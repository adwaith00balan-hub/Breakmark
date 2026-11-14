use std::sync::{
    atomic::{AtomicBool, AtomicU64, AtomicU8, Ordering},
    Mutex,
};
use serde::Serialize;
use tauri::{
    image::Image,
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Position, Size, State,
    WebviewUrl, WebviewWindowBuilder, WindowEvent,
};
use tauri_plugin_notification::NotificationExt;

const TRAY_ID: &str = "main-tray";
const MAIN_LABEL: &str = "main";
const TRAY_POPUP_LABEL: &str = "tray-popup";
const TOAST_LABEL: &str = "toast-popup";
const OVERLAY_PREFIX: &str = "overlay";
const BACKDROP_PREFIX: &str = "overlay-backdrop-";
const APP_ICON: &[u8] = include_bytes!("../icons/icon.png");

#[cfg(target_os = "macos")]
const TRAY_ICON_RUNNING: &[u8] = include_bytes!("../icons/tray-template.png");
#[cfg(target_os = "macos")]
const TRAY_ICON_WARNING: &[u8] = include_bytes!("../icons/tray-template.png");
#[cfg(target_os = "macos")]
const TRAY_ICON_PAUSED: &[u8] = include_bytes!("../icons/tray-template-paused.png");
#[cfg(target_os = "macos")]
const TRAY_ICON_STOPPED: &[u8] = include_bytes!("../icons/tray-template-paused.png");

#[cfg(not(target_os = "macos"))]
const TRAY_ICON_RUNNING: &[u8] = include_bytes!("../icons/tray-running.png");
#[cfg(not(target_os = "macos"))]
const TRAY_ICON_WARNING: &[u8] = include_bytes!("../icons/tray-warning.png");
#[cfg(not(target_os = "macos"))]
const TRAY_ICON_PAUSED: &[u8] = include_bytes!("../icons/tray-paused.png");
#[cfg(not(target_os = "macos"))]
const TRAY_ICON_STOPPED: &[u8] = include_bytes!("../icons/tray-stopped.png");

struct AppRuntimeState {
    close_to_tray: AtomicBool,
    initial_show_done: AtomicBool,
    timer_mode: AtomicU8,
    last_icon_variant: Mutex<Option<String>>,
    overlay_seq: AtomicU64,
    active_overlay_label: Mutex<Option<String>>,
    toast_seq: AtomicU64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct OverlayOpenResult {
    label: String,
    already_existed: bool,
}

#[cfg(target_os = "windows")]
mod platform {
    use std::mem::zeroed;
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::Graphics::Gdi::{
        GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST,
    };
    use windows_sys::Win32::System::SystemInformation::GetTickCount64;
    use windows_sys::Win32::System::Threading::GetCurrentProcessId;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    use windows_sys::Win32::UI::Shell::{
        SHQueryUserNotificationState, QUERY_USER_NOTIFICATION_STATE, QUNS_BUSY,
        QUNS_PRESENTATION_MODE, QUNS_RUNNING_D3D_FULL_SCREEN,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        GetDesktopWindow, GetForegroundWindow, GetShellWindow, GetWindowRect,
        GetWindowThreadProcessId,
    };

    pub fn system_idle_seconds() -> u64 {
        unsafe {
            let mut lii: LASTINPUTINFO = zeroed();
            lii.cbSize = std::mem::size_of::<LASTINPUTINFO>() as u32;
            if GetLastInputInfo(&mut lii) == 0 {
                return 0;
            }
            let now_tick = (GetTickCount64() & 0xFFFF_FFFF) as u32;
            let diff = now_tick.wrapping_sub(lii.dwTime);
            if diff > 0xF000_0000 {
                0
            } else {
                (diff as u64) / 1000
            }
        }
    }

    pub fn is_fullscreen_app_active() -> bool {
        unsafe {
            let mut quns: QUERY_USER_NOTIFICATION_STATE = 0;
            let hr = SHQueryUserNotificationState(&mut quns);
            if hr >= 0
                && (quns == QUNS_BUSY
                    || quns == QUNS_RUNNING_D3D_FULL_SCREEN
                    || quns == QUNS_PRESENTATION_MODE)
            {
                return true;
            }

            let fg = GetForegroundWindow();
            if (fg as usize) == 0 || fg == GetDesktopWindow() || fg == GetShellWindow() {
                return false;
            }

            let mut fg_pid: u32 = 0;
            GetWindowThreadProcessId(fg, &mut fg_pid);
            if fg_pid == GetCurrentProcessId() {
                return false;
            }

            let mut rect: RECT = zeroed();
            if GetWindowRect(fg, &mut rect) == 0 {
                return false;
            }
            if rect.right <= rect.left || rect.bottom <= rect.top {
                return false;
            }

            let mon = MonitorFromWindow(fg, MONITOR_DEFAULTTONEAREST);
            if (mon as usize) == 0 {
                return false;
            }

            let mut mi: MONITORINFO = zeroed();
            mi.cbSize = std::mem::size_of::<MONITORINFO>() as u32;
            if GetMonitorInfoW(mon, &mut mi) == 0 {
                return false;
            }

            rect.left <= mi.rcMonitor.left
                && rect.top <= mi.rcMonitor.top
                && rect.right >= mi.rcMonitor.right
                && rect.bottom >= mi.rcMonitor.bottom
        }
    }
}

#[cfg(target_os = "macos")]
mod platform {
    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGEventSourceSecondsSinceLastEventType(state_id: i32, event_type: u32) -> f64;
        fn CGMainDisplayID() -> u32;
        fn CGDisplayIsCaptured(display: u32) -> i32;
    }

    pub fn system_idle_seconds() -> u64 {
        const K_CG_EVENT_SOURCE_STATE_HID_SYSTEM_STATE: i32 = 1;
        const K_CG_ANY_INPUT_EVENT_TYPE: u32 = !0u32;
        let secs = unsafe {
            CGEventSourceSecondsSinceLastEventType(
                K_CG_EVENT_SOURCE_STATE_HID_SYSTEM_STATE,
                K_CG_ANY_INPUT_EVENT_TYPE,
            )
        };
        if secs.is_finite() && secs >= 0.0 {
            secs.floor() as u64
        } else {
            0
        }
    }

    pub fn is_fullscreen_app_active() -> bool {
        if unsafe { CGDisplayIsCaptured(CGMainDisplayID()) != 0 } {
            return true;
        }

        if let Ok(output) = std::process::Command::new("/usr/bin/pmset")
            .args(["-g", "assertions"])
            .output()
        {
            if let Ok(stdout) = std::str::from_utf8(&output.stdout) {
                for line in stdout.lines() {
                    let mut parts = line.split_whitespace();
                    if let (Some(key), Some(val)) = (parts.next(), parts.next()) {
                        if key == "PreventUserIdleDisplaySleep" && val == "1" {
                            return true;
                        }
                    }
                }
            }
        }

        false
    }
}

#[cfg(not(any(target_os = "windows", target_os = "macos")))]
mod platform {
    pub fn system_idle_seconds() -> u64 {
        0
    }

    pub fn is_fullscreen_app_active() -> bool {
        false
    }
}

fn show_main_window(app: &AppHandle) {
    app.state::<AppRuntimeState>()
        .initial_show_done
        .store(true, Ordering::SeqCst);
    if let Some(window) = app.get_webview_window(MAIN_LABEL) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        let _ = window.emit("breakmark://window-revealed", ());
    }
}

fn toggle_main_window(app: &AppHandle) {
    app.state::<AppRuntimeState>()
        .initial_show_done
        .store(true, Ordering::SeqCst);
    if let Some(window) = app.get_webview_window(MAIN_LABEL) {
        let is_visible = window.is_visible().unwrap_or(false);
        let is_minimized = window.is_minimized().unwrap_or(false);
        if is_visible && !is_minimized {
            let _ = window.hide();
        } else {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
            let _ = window.emit("breakmark://window-revealed", ());
        }
    }
}

#[tauri::command]
fn reveal_main_window(app: AppHandle, state: State<'_, AppRuntimeState>) {
    state.initial_show_done.store(true, Ordering::SeqCst);
    if let Some(window) = app.get_webview_window(MAIN_LABEL) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        let _ = window.emit("breakmark://window-revealed", ());
    }
}

#[tauri::command]
fn update_tray_state(
    app: AppHandle,
    state: State<'_, AppRuntimeState>,
    tooltip: String,
    menu_status: String,
    icon_variant: String,
) -> Result<(), String> {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let _ = tray.set_tooltip(Some(&tooltip));

        let mut last_variant = state
            .last_icon_variant
            .lock()
            .map_err(|_| "tray state lock poisoned".to_string())?;
        if last_variant.as_deref() != Some(icon_variant.as_str()) {
            let icon_bytes = match icon_variant.as_str() {
                "running" => TRAY_ICON_RUNNING,
                "warning" => TRAY_ICON_WARNING,
                "paused" => TRAY_ICON_PAUSED,
                "stopped" => TRAY_ICON_STOPPED,
                _ => TRAY_ICON_RUNNING,
            };
            if let Ok(icon) = Image::from_bytes(icon_bytes) {
                let _ = tray.set_icon(Some(icon));
                #[cfg(target_os = "macos")]
                let _ = tray.set_icon_as_template(true);
            }
            *last_variant = Some(icon_variant.clone());
        }
    }

    // Broadcast live status & variant to custom Penpot tray popup window
    let _ = app.emit_to(
        TRAY_POPUP_LABEL,
        "breakmark://tray-status-update",
        serde_json::json!({
            "status": menu_status,
            "variant": icon_variant
        }),
    );

    Ok(())
}

#[tauri::command]
fn hide_tray_popup(app: AppHandle) {
    if let Some(win) = app.get_webview_window(TRAY_POPUP_LABEL) {
        let _ = win.hide();
    }
}

#[tauri::command]
fn show_os_notification(app: AppHandle, title: String, body: String) {
    let _ = app
        .notification()
        .builder()
        .title(title)
        .body(body)
        .show();
}

#[tauri::command]
fn show_desktop_toast(
    app: AppHandle,
    state: State<'_, AppRuntimeState>,
    title: String,
    message: String,
    icon: String,
    variant: String,
) {
    if let Some(win) = app.get_webview_window(TOAST_LABEL) {
        let _ = win.set_ignore_cursor_events(true);

        let monitor = win
            .current_monitor()
            .ok()
            .flatten()
            .or_else(|| app.primary_monitor().ok().flatten());
        let (mon_pos, mon_size, scale) = if let Some(m) = monitor {
            (*m.position(), *m.size(), m.scale_factor())
        } else {
            (PhysicalPosition::new(0, 0), PhysicalSize::new(1920, 1080), 1.0)
        };

        let safe_scale = if scale > 0.0 { scale } else { 1.0 };
        let toast_w = 360.0 * safe_scale;
        let toast_h = 72.0 * safe_scale;

        let _ = win.set_size(Size::Physical(PhysicalSize::new(
            toast_w as u32,
            toast_h as u32,
        )));

        // Position in bottom-right corner of screen, above taskbar (standard 48px taskbar + 16px desktop padding)
        let target_x = (mon_pos.x + mon_size.width as i32) as f64 - toast_w - (16.0 * safe_scale);
        let target_y = (mon_pos.y + mon_size.height as i32) as f64 - toast_h - (60.0 * safe_scale);

        let _ = win.set_position(Position::Physical(PhysicalPosition::new(
            target_x as i32,
            target_y as i32,
        )));

        let _ = win.show();
        let _ = win.set_always_on_top(true);

        let payload = serde_json::json!({
            "title": title,
            "message": message,
            "icon": icon,
            "variant": variant
        });

        let _ = win.emit("breakmark://toast-payload", payload.clone());
        let _ = app.emit_to(TOAST_LABEL, "breakmark://toast-payload", payload);

        // Native failsafe auto-hide: guarantees the toast window closes even if WebView2 background timers are throttled
        let seq = state.toast_seq.fetch_add(1, Ordering::Relaxed) + 1;
        let hide_app = app.clone();
        std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_millis(4200));
            if hide_app.state::<AppRuntimeState>().toast_seq.load(Ordering::Relaxed) == seq {
                if let Some(w) = hide_app.get_webview_window(TOAST_LABEL) {
                    let _ = w.hide();
                }
            }
        });
    }
}

#[tauri::command]
fn hide_desktop_toast(app: AppHandle) {
    if let Some(win) = app.get_webview_window(TOAST_LABEL) {
        let _ = win.hide();
    }
}

fn toggle_tray_popup(app: &AppHandle, click_pos: PhysicalPosition<f64>) {
    if let Some(win) = app.get_webview_window(TRAY_POPUP_LABEL) {
        let is_vis = win.is_visible().unwrap_or(false);
        if is_vis {
            let _ = win.hide();
            return;
        }

        let monitor = win
            .current_monitor()
            .ok()
            .flatten()
            .or_else(|| app.primary_monitor().ok().flatten());
        let (mon_pos, mon_size, scale) = if let Some(m) = monitor {
            (*m.position(), *m.size(), m.scale_factor())
        } else {
            (PhysicalPosition::new(0, 0), PhysicalSize::new(1920, 1080), 1.0)
        };

        let safe_scale = if scale > 0.0 { scale } else { 1.0 };
        let popup_w = 384.0 * safe_scale;
        let popup_h = 260.0 * safe_scale;

        // In the 384px wide window, the 224px menu card is right-aligned.
        // Align the center of the menu card with the click X coordinate.
        let target_x = click_pos.x - (popup_w - (112.0 * safe_scale));
        let clamped_x = target_x.clamp(
            mon_pos.x as f64 + (8.0 * safe_scale),
            (mon_pos.x + mon_size.width as i32) as f64 - popup_w - (8.0 * safe_scale),
        );

        let target_y = if click_pos.y > (mon_pos.y as f64 + (mon_size.height as f64 / 2.0)) {
            // Taskbar is at the bottom: place popup above taskbar
            click_pos.y - popup_h - (6.0 * safe_scale)
        } else {
            // Taskbar is at the top: place popup below taskbar
            click_pos.y + (6.0 * safe_scale)
        };
        let clamped_y = target_y.clamp(
            mon_pos.y as f64 + (8.0 * safe_scale),
            (mon_pos.y + mon_size.height as i32) as f64 - popup_h - (8.0 * safe_scale),
        );

        let _ = win.set_position(Position::Physical(PhysicalPosition::new(
            clamped_x as i32,
            clamped_y as i32,
        )));
        let _ = win.show();
        let _ = win.set_focus();
        let _ = app.emit_to(TRAY_POPUP_LABEL, "breakmark://tray-popup-opened", ());
    }
}

#[tauri::command]
fn set_close_to_tray(state: State<'_, AppRuntimeState>, enabled: bool) {
    state.close_to_tray.store(enabled, Ordering::Relaxed);
}

#[tauri::command]
fn set_timer_mode(state: State<'_, AppRuntimeState>, mode: u8) {
    let clamped = if mode > 2 { 1 } else { mode };
    state.timer_mode.store(clamped, Ordering::Relaxed);
}

#[tauri::command]
async fn get_system_idle_seconds() -> Result<u64, String> {
    Ok(platform::system_idle_seconds())
}

#[tauri::command]
async fn is_fullscreen_app_active() -> Result<bool, String> {
    Ok(platform::is_fullscreen_app_active())
}

fn collect_monitor_geoms(app: &AppHandle) -> Vec<(PhysicalPosition<i32>, PhysicalSize<u32>, f64)> {
    app.available_monitors()
        .unwrap_or_default()
        .into_iter()
        .map(|mon| (*mon.position(), *mon.size(), mon.scale_factor()))
        .collect()
}

fn find_primary_geom(
    app: &AppHandle,
    monitors: &[(PhysicalPosition<i32>, PhysicalSize<u32>, f64)],
) -> (PhysicalPosition<i32>, PhysicalSize<u32>, f64) {
    if let Some(mon) = app
        .get_webview_window(MAIN_LABEL)
        .and_then(|w| w.current_monitor().ok().flatten())
    {
        let geom = (*mon.position(), *mon.size(), mon.scale_factor());
        if monitors.is_empty() || monitors.iter().any(|m| m.0 == geom.0 && m.1 == geom.1) {
            return geom;
        }
    }

    if let Some(mon) = app.primary_monitor().ok().flatten() {
        return (*mon.position(), *mon.size(), mon.scale_factor());
    }

    monitors.first().copied().unwrap_or((
        PhysicalPosition::new(0, 0),
        PhysicalSize::new(1920, 1080),
        1.0,
    ))
}

fn destroy_secondary_backdrops(app: &AppHandle) {
    for (label, win) in app.webview_windows() {
        if label.starts_with(BACKDROP_PREFIX) {
            let _ = win.set_ignore_cursor_events(true);
            let _ = win.set_focusable(false);
            let _ = win.hide();
            let _ = win.destroy();
        }
    }
}

fn build_fullscreen_window(
    app: &AppHandle,
    label: &str,
    url: &str,
    title: &str,
    geom: (PhysicalPosition<i32>, PhysicalSize<u32>, f64),
    ignore_cursor: bool,
    focusable: bool,
    focus_on_show: bool,
) -> Result<(), String> {
    let (phys_pos, phys_size, scale) = geom;
    let safe_scale = if scale > 0.0 { scale } else { 1.0 };
    let lx = (phys_pos.x as f64) / safe_scale;
    let ly = (phys_pos.y as f64) / safe_scale;
    let lw = (phys_size.width as f64) / safe_scale;
    let lh = (phys_size.height as f64) / safe_scale;

    let mut builder = WebviewWindowBuilder::new(app, label, WebviewUrl::App(url.into()))
        .title(title)
        .position(lx, ly)
        .inner_size(lw, lh)
        .decorations(false)
        .transparent(true)
        .always_on_top(true)
        .skip_taskbar(true)
        .shadow(false)
        .resizable(false)
        .closable(false)
        .visible(false)
        .focusable(focusable);

    #[cfg(target_os = "macos")]
    {
        builder = builder.visible_on_all_workspaces(true);
    }

    let win = builder.build().map_err(|e| e.to_string())?;
    let _ = win.set_position(Position::Physical(phys_pos));
    let _ = win.set_size(Size::Physical(phys_size));
    let _ = win.set_position(Position::Physical(phys_pos));
    let _ = win.set_size(Size::Physical(phys_size));
    let _ = win.set_ignore_cursor_events(ignore_cursor);
    // Note: Do not show window immediately. The frontend handshake (reveal_overlay_window)
    // reveals the window only after WebView2 has fully rendered the intervention card to guarantee 0ms flicker.

    Ok(())
}

fn spawn_secondary_backdrops(
    app: &AppHandle,
    seq: u64,
    overlay_label: &str,
    geoms: Vec<(PhysicalPosition<i32>, PhysicalSize<u32>, f64)>,
    ignore_cursor: bool,
    focusable: bool,
) {
    let url = format!("index.html?window=backdrop&target={overlay_label}");
    for (idx, geom) in geoms.into_iter().enumerate() {
        let label = format!("{BACKDROP_PREFIX}{seq}-{idx}");
        let _ = build_fullscreen_window(
            app,
            &label,
            &url,
            "BreakMark Screen Dimmer",
            geom,
            ignore_cursor,
            focusable,
            false,
        );
    }
}

#[tauri::command]
async fn open_break_overlay(
    app: AppHandle,
    ignore_cursor: bool,
    focusable: bool,
    cover_all_monitors: bool,
) -> Result<OverlayOpenResult, String> {
    let state = app.state::<AppRuntimeState>();
    let monitors = collect_monitor_geoms(&app);
    let primary_geom = find_primary_geom(&app, &monitors);
    let (phys_pos, phys_size, _) = primary_geom;

    destroy_secondary_backdrops(&app);

    let existing_label = state
        .active_overlay_label
        .lock()
        .map_err(|_| "overlay state lock poisoned".to_string())?
        .clone();

    if let Some(ref label) = existing_label {
        if let Some(existing) = app.get_webview_window(label) {
            if cover_all_monitors {
                let seq = state.overlay_seq.fetch_add(1, Ordering::Relaxed) + 1;
                let secondary_geoms: Vec<_> = monitors
                    .into_iter()
                    .filter(|g| g.0 != phys_pos || g.1 != phys_size)
                    .collect();
                spawn_secondary_backdrops(
                    &app,
                    seq,
                    label,
                    secondary_geoms,
                    ignore_cursor,
                    focusable,
                );
            }
            let _ = existing.set_position(Position::Physical(phys_pos));
            let _ = existing.set_size(Size::Physical(phys_size));
            let _ = existing.set_position(Position::Physical(phys_pos));
            let _ = existing.set_size(Size::Physical(phys_size));
            let _ = existing.set_ignore_cursor_events(ignore_cursor);
            let _ = existing.set_focusable(focusable);
            return Ok(OverlayOpenResult {
                label: label.clone(),
                already_existed: true,
            });
        }
    }

    let seq = state.overlay_seq.fetch_add(1, Ordering::Relaxed) + 1;
    let overlay_label = format!("{OVERLAY_PREFIX}-{seq}");

    if cover_all_monitors {
        let secondary_geoms: Vec<_> = monitors
            .into_iter()
            .filter(|g| g.0 != phys_pos || g.1 != phys_size)
            .collect();
        spawn_secondary_backdrops(
            &app,
            seq,
            &overlay_label,
            secondary_geoms,
            ignore_cursor,
            focusable,
        );
    }

    build_fullscreen_window(
        &app,
        &overlay_label,
        "index.html?window=overlay",
        "BreakMark Break Overlay",
        primary_geom,
        ignore_cursor,
        focusable,
        true,
    )?;

    if let Ok(mut guard) = state.active_overlay_label.lock() {
        *guard = Some(overlay_label.clone());
    }

    Ok(OverlayOpenResult {
        label: overlay_label,
        already_existed: false,
    })
}

#[tauri::command]
async fn sync_overlay_monitors(
    app: AppHandle,
    ignore_cursor: bool,
    focusable: bool,
    cover_all_monitors: bool,
) -> Result<(), String> {
    let state = app.state::<AppRuntimeState>();
    let active_label = state
        .active_overlay_label
        .lock()
        .map_err(|_| "overlay state lock poisoned".to_string())?
        .clone();

    let Some(overlay_label) = active_label else {
        destroy_secondary_backdrops(&app);
        return Ok(());
    };

    let Some(overlay) = app.get_webview_window(&overlay_label) else {
        destroy_secondary_backdrops(&app);
        return Ok(());
    };

    let monitors = collect_monitor_geoms(&app);
    let fallback_geom = find_primary_geom(&app, &monitors);

    let overlay_on_known_monitor = overlay
        .outer_position()
        .ok()
        .map(|pos| {
            monitors.iter().any(|m| {
                pos.x >= m.0.x
                    && pos.x < m.0.x + (m.1.width as i32)
                    && pos.y >= m.0.y
                    && pos.y < m.0.y + (m.1.height as i32)
            })
        })
        .unwrap_or(false);

    let active_geom = if overlay_on_known_monitor {
        overlay
            .current_monitor()
            .ok()
            .flatten()
            .map(|m| (*m.position(), *m.size(), m.scale_factor()))
            .unwrap_or(fallback_geom)
    } else {
        let _ = overlay.set_position(Position::Physical(fallback_geom.0));
        let _ = overlay.set_size(Size::Physical(fallback_geom.1));
        let _ = overlay.set_position(Position::Physical(fallback_geom.0));
        let _ = overlay.set_size(Size::Physical(fallback_geom.1));
        let _ = overlay.show();
        if focusable {
            let _ = overlay.set_focus();
        }
        fallback_geom
    };

    if cover_all_monitors {
        let secondary_geoms: Vec<_> = monitors
            .into_iter()
            .filter(|m| m.0 != active_geom.0 || m.1 != active_geom.1)
            .collect();
        let existing_backdrops: Vec<_> = app
            .webview_windows()
            .into_iter()
            .filter(|(label, _)| label.starts_with(BACKDROP_PREFIX))
            .collect();

        let geometries_match = existing_backdrops.len() == secondary_geoms.len()
            && secondary_geoms.iter().all(|geom| {
                existing_backdrops.iter().any(|(_, win)| {
                    win.outer_position().ok() == Some(geom.0)
                        && win.outer_size().ok() == Some(geom.1)
                })
            });

        if !geometries_match {
            destroy_secondary_backdrops(&app);
            let seq = state.overlay_seq.fetch_add(1, Ordering::Relaxed) + 1;
            spawn_secondary_backdrops(
                &app,
                seq,
                &overlay_label,
                secondary_geoms,
                ignore_cursor,
                focusable,
            );
        }
    }

    Ok(())
}

#[tauri::command]
async fn focus_break_overlay(app: AppHandle) -> Result<(), String> {
    let state = app.state::<AppRuntimeState>();
    let active_label = state
        .active_overlay_label
        .lock()
        .ok()
        .and_then(|guard| guard.clone());
    if let Some(label) = active_label {
        if let Some(overlay) = app.get_webview_window(&label) {
            let _ = overlay.set_focusable(true);
            let _ = overlay.show();
            let _ = overlay.set_focus();
        }
    }
    Ok(())
}

#[tauri::command]
async fn close_break_overlay(app: AppHandle) -> Result<(), String> {
    let state = app.state::<AppRuntimeState>();
    if let Ok(mut guard) = state.active_overlay_label.lock() {
        *guard = None;
    }
    for (label, win) in app.webview_windows() {
        if label == OVERLAY_PREFIX || label.starts_with("overlay-") {
            let _ = win.set_ignore_cursor_events(true);
            let _ = win.set_focusable(false);
            let _ = win.hide();
            let _ = win.destroy();
        }
    }
    Ok(())
}

#[tauri::command]
async fn reveal_overlay_window(app: AppHandle, label: String, focus: bool) -> Result<(), String> {
    if let Some(win) = app.get_webview_window(&label) {
        let _ = win.show();
        if focus {
            let _ = win.set_focus();
        }
    }
    for (l, w) in app.webview_windows() {
        if l.starts_with(BACKDROP_PREFIX) {
            let _ = w.show();
        }
    }
    Ok(())
}

#[tauri::command]
async fn toggle_media_playback() -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
            keybd_event, KEYEVENTF_KEYUP, VK_MEDIA_PLAY_PAUSE,
        };
        unsafe {
            keybd_event(VK_MEDIA_PLAY_PAUSE as u8, 0, 0, 0);
            keybd_event(VK_MEDIA_PLAY_PAUSE as u8, 0, KEYEVENTF_KEYUP, 0);
        }
    }
    Ok(())
}

#[tauri::command]
fn exit_app(app: AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            show_main_window(app);
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_notification::init())
        .manage(AppRuntimeState {
            close_to_tray: AtomicBool::new(true),
            initial_show_done: AtomicBool::new(false),
            timer_mode: AtomicU8::new(1),
            last_icon_variant: Mutex::new(None),
            overlay_seq: AtomicU64::new(0),
            active_overlay_label: Mutex::new(None),
            toast_seq: AtomicU64::new(0),
        })
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            if let Some(main_win) = app.get_webview_window(MAIN_LABEL) {
                if let Ok(app_icon) = Image::from_bytes(APP_ICON) {
                    let _ = main_win.set_icon(app_icon);
                }
            }

            // Pre-create dedicated custom Penpot tray popup window (transparent & frameless)
            let _ = WebviewWindowBuilder::new(
                app,
                TRAY_POPUP_LABEL,
                WebviewUrl::App("index.html?window=tray".into()),
            )
            .title("BreakMark Tray")
            .inner_size(384.0, 260.0)
            .decorations(false)
            .transparent(true)
            .always_on_top(true)
            .skip_taskbar(true)
            .shadow(false)
            .resizable(false)
            .closable(false)
            .visible(false)
            .focusable(true)
            .build();

            // Pre-create dedicated custom Penpot desktop toast notification window (non-focusable, floating, click-through)
            if let Ok(toast_win) = WebviewWindowBuilder::new(
                app,
                TOAST_LABEL,
                WebviewUrl::App("index.html?window=toast".into()),
            )
            .title("BreakMark Notification")
            .inner_size(360.0, 72.0)
            .decorations(false)
            .transparent(true)
            .always_on_top(true)
            .skip_taskbar(true)
            .shadow(false)
            .resizable(false)
            .closable(false)
            .visible(false)
            .focusable(false)
            .build()
            {
                let _ = toast_win.set_ignore_cursor_events(true);
            }

            let initial_icon = Image::from_bytes(TRAY_ICON_STOPPED)?;
            let mut tray_builder = TrayIconBuilder::with_id(TRAY_ID)
                .icon(initial_icon)
                .tooltip("BreakMark")
                .show_menu_on_left_click(false)
                .on_tray_icon_event(|tray, event| {
                    match event {
                        TrayIconEvent::Click {
                            button: MouseButton::Left,
                            button_state: MouseButtonState::Up,
                            ..
                        } => {
                            if let Some(popup) = tray.app_handle().get_webview_window(TRAY_POPUP_LABEL) {
                                let _ = popup.hide();
                            }
                            toggle_main_window(tray.app_handle());
                        }
                        TrayIconEvent::Click {
                            button: MouseButton::Right,
                            button_state: MouseButtonState::Up,
                            position,
                            ..
                        } => {
                            toggle_tray_popup(tray.app_handle(), position);
                        }
                        _ => {}
                    }
                });

            #[cfg(target_os = "macos")]
            {
                tray_builder = tray_builder.icon_as_template(true);
            }

            let tray = tray_builder.build(app)?;
            app.manage(tray);

            let app_handle = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_millis(1500));
                let rt = app_handle.state::<AppRuntimeState>();
                if !rt.initial_show_done.swap(true, Ordering::SeqCst) {
                    show_main_window(&app_handle);
                }
            });

            // Native background ticker keeps focus/break clocks and AFK polling accurate
            // even when Windows WebView2 throttles hidden-window DOM timers.
            let tick_app = app.handle().clone();
            std::thread::spawn(move || {
                let mut last_work_emit = std::time::Instant::now();
                loop {
                    let mode = tick_app
                        .state::<AppRuntimeState>()
                        .timer_mode
                        .load(Ordering::Relaxed);
                    match mode {
                        2 => {
                            std::thread::sleep(std::time::Duration::from_millis(200));
                            let _ = tick_app.emit_to(MAIN_LABEL, "breakmark://bg-tick", 2u8);
                        }
                        1 => {
                            std::thread::sleep(std::time::Duration::from_millis(250));
                            if last_work_emit.elapsed() >= std::time::Duration::from_millis(1000) {
                                last_work_emit = std::time::Instant::now();
                                let _ = tick_app.emit_to(MAIN_LABEL, "breakmark://bg-tick", 1u8);
                            }
                        }
                        _ => {
                            std::thread::sleep(std::time::Duration::from_millis(500));
                            last_work_emit = std::time::Instant::now();
                        }
                    }
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == MAIN_LABEL {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    let close_to_tray = window
                        .app_handle()
                        .state::<AppRuntimeState>()
                        .close_to_tray
                        .load(Ordering::Relaxed);
                    if close_to_tray {
                        api.prevent_close();
                        let _ = window.hide();
                    } else {
                        window.app_handle().exit(0);
                    }
                }
            } else if window.label() == TRAY_POPUP_LABEL {
                if let WindowEvent::Focused(false) = event {
                    let _ = window.hide();
                }
            } else if window.label() == TOAST_LABEL {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            } else if window.label().starts_with(OVERLAY_PREFIX) {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            update_tray_state,
            set_close_to_tray,
            set_timer_mode,
            reveal_main_window,
            hide_tray_popup,
            show_os_notification,
            show_desktop_toast,
            hide_desktop_toast,
            get_system_idle_seconds,
            is_fullscreen_app_active,
            open_break_overlay,
            reveal_overlay_window,
            toggle_media_playback,
            sync_overlay_monitors,
            focus_break_overlay,
            close_break_overlay,
            exit_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running BreakMark desktop application");
}

