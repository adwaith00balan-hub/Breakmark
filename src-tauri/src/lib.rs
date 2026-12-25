use std::sync::{
    atomic::{AtomicBool, AtomicU64, Ordering},
    Condvar, Mutex,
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
    timer_mode: Mutex<u8>,
    timer_cvar: Condvar,
    last_icon_variant: Mutex<Option<String>>,
    overlay_seq: AtomicU64,
    active_overlay_label: Mutex<Option<String>>,
    toast_seq: AtomicU64,
    tray_seq: AtomicU64,
    tray_opened_at: Mutex<Option<std::time::Instant>>,
    tray_reveal_requested: AtomicBool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct OverlayOpenResult {
    label: String,
    already_existed: bool,
}

#[cfg(target_os = "windows")]
mod platform {
    use std::ffi::c_void;
    use std::mem::zeroed;
    use windows_sys::Win32::System::SystemInformation::GetTickCount64;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};

    #[repr(C)]
    struct ProcessEntry32W {
        dw_size: u32,
        cnt_usage: u32,
        th32_process_id: u32,
        th32_default_heap_id: usize,
        th32_module_id: u32,
        cnt_threads: u32,
        th32_parent_process_id: u32,
        pc_pri_class_base: i32,
        dw_flags: u32,
        sz_exe_file: [u16; 260],
    }

    #[link(name = "kernel32")]
    extern "system" {
        fn GetCurrentProcessId() -> u32;
        fn OpenProcess(dw_desired_access: u32, b_inherit_handle: i32, dw_process_id: u32) -> *mut c_void;
        fn SetProcessWorkingSetSize(h_process: *mut c_void, dw_min: usize, dw_max: usize) -> i32;
        fn CloseHandle(h_object: *mut c_void) -> i32;
        fn CreateToolhelp32Snapshot(dw_flags: u32, th32_process_id: u32) -> *mut c_void;
        fn Process32FirstW(h_snapshot: *mut c_void, lppe: *mut ProcessEntry32W) -> i32;
        fn Process32NextW(h_snapshot: *mut c_void, lppe: *mut ProcessEntry32W) -> i32;
    }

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

    pub fn trim_process_tree_memory() {
        const TH32CS_SNAPPROCESS: u32 = 0x0000_0002;
        const PROCESS_SET_QUOTA: u32 = 0x0100;
        const PROCESS_QUERY_INFORMATION: u32 = 0x0400;

        unsafe {
            let root_pid = GetCurrentProcessId();
            let mut target_pids = vec![root_pid];

            let snap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
            let invalid = -1isize as *mut c_void;
            if !snap.is_null() && snap != invalid {
                let mut pairs: Vec<(u32, u32)> = Vec::new();
                let mut entry: ProcessEntry32W = zeroed();
                entry.dw_size = std::mem::size_of::<ProcessEntry32W>() as u32;
                if Process32FirstW(snap, &mut entry) != 0 {
                    loop {
                        pairs.push((entry.th32_process_id, entry.th32_parent_process_id));
                        if Process32NextW(snap, &mut entry) == 0 {
                            break;
                        }
                    }
                }
                CloseHandle(snap);

                // Walk 2 levels deep: breakmark.exe -> WebView2 Manager -> GPU / Renderer / Utility
                for _ in 0..2 {
                    let mut added = false;
                    for &(pid, ppid) in &pairs {
                        if target_pids.contains(&ppid) && !target_pids.contains(&pid) {
                            target_pids.push(pid);
                            added = true;
                        }
                    }
                    if !added {
                        break;
                    }
                }
            }

            for pid in target_pids {
                let h = OpenProcess(PROCESS_SET_QUOTA | PROCESS_QUERY_INFORMATION, 0, pid);
                if !h.is_null() {
                    SetProcessWorkingSetSize(h, usize::MAX, usize::MAX);
                    CloseHandle(h);
                }
            }
        }
    }
}

#[cfg(target_os = "macos")]
mod platform {
    #[link(name = "CoreGraphics", kind = "framework")]
    extern "C" {
        fn CGEventSourceSecondsSinceLastEventType(state_id: i32, event_type: u32) -> f64;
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

    pub fn trim_process_tree_memory() {}
}

#[cfg(not(any(target_os = "windows", target_os = "macos")))]
mod platform {
    pub fn system_idle_seconds() -> u64 {
        0
    }

    pub fn trim_process_tree_memory() {}
}

fn show_main_window(app: &AppHandle) {
    app.state::<AppRuntimeState>()
        .initial_show_done
        .store(true, Ordering::SeqCst);
    if let Some(window) = app.get_webview_window(MAIN_LABEL) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        let _ = window.emit("breakmark://hub-visibility", true);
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
            let _ = window.emit("breakmark://hub-visibility", false);
            let _ = window.hide();
            schedule_memory_trim(app.clone());
        } else {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
            let _ = window.emit("breakmark://hub-visibility", true);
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
        let _ = window.emit("breakmark://hub-visibility", true);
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

fn schedule_tray_popup_destroy(app: AppHandle) {
    let seq = app
        .state::<AppRuntimeState>()
        .tray_seq
        .fetch_add(1, Ordering::Relaxed)
        + 1;
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_secs(30));
        if app.state::<AppRuntimeState>().tray_seq.load(Ordering::Relaxed) == seq {
            if let Some(win) = app.get_webview_window(TRAY_POPUP_LABEL) {
                if !win.is_visible().unwrap_or(false) {
                    let _ = win.destroy();
                }
            }
        }
    });
}

#[tauri::command]
fn reveal_tray_popup(app: AppHandle) {
    if !app
        .state::<AppRuntimeState>()
        .tray_reveal_requested
        .swap(false, Ordering::Relaxed)
    {
        return;
    }
    if let Ok(mut guard) = app.state::<AppRuntimeState>().tray_opened_at.lock() {
        *guard = Some(std::time::Instant::now());
    }
    if let Some(win) = app.get_webview_window(TRAY_POPUP_LABEL) {
        let _ = win.show();
        let _ = win.set_focus();
    }
}

#[tauri::command]
fn hide_tray_popup(app: AppHandle) {
    if let Some(win) = app.get_webview_window(TRAY_POPUP_LABEL) {
        let _ = win.hide();
        schedule_tray_popup_destroy(app);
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

        let _ = win.unminimize();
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
    } else {
        show_os_notification(app.clone(), title, message);
    }
}

#[tauri::command]
fn hide_desktop_toast(app: AppHandle) {
    if let Some(win) = app.get_webview_window(TOAST_LABEL) {
        let _ = win.hide();
    }
}

fn preload_tray_popup(app: &AppHandle) {
    if app.get_webview_window(TRAY_POPUP_LABEL).is_some() {
        return;
    }
    app.state::<AppRuntimeState>()
        .tray_reveal_requested
        .store(false, Ordering::Relaxed);
    if WebviewWindowBuilder::new(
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
    .build()
    .is_ok()
    {
        schedule_tray_popup_destroy(app.clone());
    }
}

fn toggle_tray_popup(app: &AppHandle, click_pos: PhysicalPosition<f64>) {
    app.state::<AppRuntimeState>()
        .tray_seq
        .fetch_add(1, Ordering::Relaxed);
    app.state::<AppRuntimeState>()
        .tray_reveal_requested
        .store(true, Ordering::Relaxed);

    let monitors = collect_monitor_geoms(app);
    let matched = monitors
        .iter()
        .find(|(pos, size, _)| {
            click_pos.x >= pos.x as f64
                && click_pos.x < (pos.x + size.width as i32) as f64
                && click_pos.y >= pos.y as f64
                && click_pos.y < (pos.y + size.height as i32) as f64
        })
        .copied()
        .unwrap_or_else(|| find_primary_geom(app, &monitors));

    let (mon_pos, mon_size, scale) = matched;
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
        // Taskbar is at the bottom: place popup snugly above the tray icon
        click_pos.y - popup_h + (44.0 * safe_scale)
    } else {
        // Taskbar is at the top: place popup below taskbar
        click_pos.y + (6.0 * safe_scale)
    };
    let clamped_y = target_y.clamp(
        mon_pos.y as f64 + (8.0 * safe_scale),
        (mon_pos.y + mon_size.height as i32) as f64 - popup_h,
    );

    if let Some(win) = app.get_webview_window(TRAY_POPUP_LABEL) {
        if win.is_visible().unwrap_or(false) {
            let _ = win.hide();
            schedule_tray_popup_destroy(app.clone());
            return;
        }
        let _ = win.set_position(Position::Physical(PhysicalPosition::new(
            clamped_x as i32,
            clamped_y as i32,
        )));
        if let Ok(mut guard) = app.state::<AppRuntimeState>().tray_opened_at.lock() {
            *guard = Some(std::time::Instant::now());
        }
        let _ = win.show();
        let _ = win.set_focus();
        let _ = app.emit_to(TRAY_POPUP_LABEL, "breakmark://tray-popup-opened", ());
        return;
    }

    if let Ok(win) = WebviewWindowBuilder::new(
        app,
        TRAY_POPUP_LABEL,
        WebviewUrl::App("index.html?window=tray".into()),
    )
    .title("BreakMark Tray")
    .position(clamped_x / safe_scale, clamped_y / safe_scale)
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
    .build()
    {
        let _ = win.set_position(Position::Physical(PhysicalPosition::new(
            clamped_x as i32,
            clamped_y as i32,
        )));
    }
}

#[tauri::command]
fn set_close_to_tray(state: State<'_, AppRuntimeState>, enabled: bool) {
    state.close_to_tray.store(enabled, Ordering::Relaxed);
}

#[tauri::command]
fn set_timer_mode(state: State<'_, AppRuntimeState>, mode: u8) {
    let clamped = if mode > 3 { 1 } else { mode };
    if let Ok(mut guard) = state.timer_mode.lock() {
        if *guard != clamped {
            *guard = clamped;
            state.timer_cvar.notify_all();
        }
    }
}

#[tauri::command]
async fn get_system_idle_seconds() -> Result<u64, String> {
    Ok(platform::system_idle_seconds())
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
    _focus_on_show: bool,
) -> Result<(), String> {
    let (phys_pos, phys_size, scale) = geom;
    let safe_scale = if scale > 0.0 { scale } else { 1.0 };
    let lx = (phys_pos.x as f64) / safe_scale;
    let ly = (phys_pos.y as f64) / safe_scale;
    let lw = (phys_size.width as f64) / safe_scale;
    let lh = (phys_size.height as f64) / safe_scale;

    #[allow(unused_mut)]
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
    destroy_secondary_backdrops(&app);
    let active_label = state
        .active_overlay_label
        .lock()
        .ok()
        .and_then(|mut guard| guard.take());

    if let Some(ref label) = active_label {
        if let Some(win) = app.get_webview_window(label) {
            let _ = win.set_ignore_cursor_events(true);
            let _ = win.set_focusable(false);
            let _ = win.hide();
            let _ = win.destroy();
        }
    }

    // Safety fallback for any lingering secondary or unmanaged overlay windows
    for (label, win) in app.webview_windows() {
        if label.starts_with(BACKDROP_PREFIX) || label == OVERLAY_PREFIX || label.starts_with("overlay-") {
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

fn schedule_memory_trim(app: AppHandle) {
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(180));
        platform::trim_process_tree_memory();
        std::thread::sleep(std::time::Duration::from_millis(2320));
        if let Some(win) = app.get_webview_window(MAIN_LABEL) {
            let is_visible = win.is_visible().unwrap_or(false);
            let is_minimized = win.is_minimized().unwrap_or(false);
            if !is_visible || is_minimized {
                platform::trim_process_tree_memory();
            }
        }
    });
}

#[tauri::command]
fn trim_idle_memory(app: AppHandle) {
    schedule_memory_trim(app);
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
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .manage(AppRuntimeState {
            close_to_tray: AtomicBool::new(true),
            initial_show_done: AtomicBool::new(false),
            timer_mode: Mutex::new(0),
            timer_cvar: Condvar::new(),
            last_icon_variant: Mutex::new(None),
            overlay_seq: AtomicU64::new(0),
            active_overlay_label: Mutex::new(None),
            toast_seq: AtomicU64::new(0),
            tray_seq: AtomicU64::new(0),
            tray_opened_at: Mutex::new(None),
            tray_reveal_requested: AtomicBool::new(false),
        })
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            if let Some(main_win) = app.get_webview_window(MAIN_LABEL) {
                if let Ok(app_icon) = Image::from_bytes(APP_ICON) {
                    let _ = main_win.set_icon(app_icon);
                }
            }

            let initial_icon = Image::from_bytes(TRAY_ICON_STOPPED)?;
            #[allow(unused_mut)]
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
                                let _ = popup.destroy();
                            }
                            toggle_main_window(tray.app_handle());
                        }
                        TrayIconEvent::Enter { .. } => {
                            preload_tray_popup(tray.app_handle());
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
            // when running, coarsens to 5s when hidden far from break, and parks at 0% CPU when stopped.
            let tick_app = app.handle().clone();
            std::thread::spawn(move || {
                loop {
                    let mode = {
                        let rt = tick_app.state::<AppRuntimeState>();
                        let mut guard = match rt.timer_mode.lock() {
                            Ok(g) => g,
                            Err(poisoned) => poisoned.into_inner(),
                        };
                        while *guard == 0 {
                            guard = match rt.timer_cvar.wait(guard) {
                                Ok(g) => g,
                                Err(poisoned) => poisoned.into_inner(),
                            };
                        }
                        let current_mode = *guard;
                        let wait_dur = match current_mode {
                            2 => std::time::Duration::from_millis(200),
                            3 => std::time::Duration::from_millis(5000),
                            _ => std::time::Duration::from_millis(1000),
                        };
                        let deadline = std::time::Instant::now() + wait_dur;
                        loop {
                            let now = std::time::Instant::now();
                            if now >= deadline || *guard != current_mode {
                                break;
                            }
                            let (next_guard, _) = match rt.timer_cvar.wait_timeout(guard, deadline - now) {
                                Ok(res) => res,
                                Err(poisoned) => poisoned.into_inner(),
                            };
                            guard = next_guard;
                        }
                        if *guard != current_mode {
                            continue;
                        }
                        current_mode
                    };
                    let _ = tick_app.emit_to(MAIN_LABEL, "breakmark://bg-tick", mode);
                }
            });

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == MAIN_LABEL {
                match event {
                    WindowEvent::Focused(true) => {
                        let _ = window.emit("breakmark://hub-visibility", true);
                    }
                    WindowEvent::CloseRequested { api, .. } => {
                        let close_to_tray = window
                            .app_handle()
                            .state::<AppRuntimeState>()
                            .close_to_tray
                            .load(Ordering::Relaxed);
                        if close_to_tray {
                            api.prevent_close();
                            let _ = window.emit("breakmark://hub-visibility", false);
                            let _ = window.hide();
                            schedule_memory_trim(window.app_handle().clone());
                        } else {
                            window.app_handle().exit(0);
                        }
                    }
                    _ => {}
                }
            } else if window.label() == TRAY_POPUP_LABEL {
                if let WindowEvent::Focused(false) = event {
                    let within_grace = window
                        .app_handle()
                        .state::<AppRuntimeState>()
                        .tray_opened_at
                        .lock()
                        .ok()
                        .and_then(|g| *g)
                        .map(|t| t.elapsed() < std::time::Duration::from_millis(350))
                        .unwrap_or(false);
                    if !within_grace {
                        let _ = window.hide();
                        schedule_tray_popup_destroy(window.app_handle().clone());
                    }
                }
            } else if window.label() == TOAST_LABEL {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            } else if window.label().starts_with(OVERLAY_PREFIX) {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            update_tray_state,
            set_close_to_tray,
            set_timer_mode,
            reveal_main_window,
            reveal_tray_popup,
            hide_tray_popup,
            show_os_notification,
            show_desktop_toast,
            hide_desktop_toast,
            get_system_idle_seconds,
            open_break_overlay,
            reveal_overlay_window,
            toggle_media_playback,
            sync_overlay_monitors,
            focus_break_overlay,
            close_break_overlay,
            trim_idle_memory,
            exit_app,
        ])
        .run(tauri::generate_context!())
        .expect("error while running BreakMark desktop application");
}

