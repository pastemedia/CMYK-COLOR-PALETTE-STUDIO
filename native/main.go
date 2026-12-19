package main

import (
	_ "embed"
	webview "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"unsafe"
)

//go:embed assets/Chroma.html
var app []byte

func alert(message string) {
	title, _ := windows.UTF16PtrFromString("Chroma")
	msg, _ := windows.UTF16PtrFromString(message)
	windows.NewLazySystemDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(msg)), uintptr(unsafe.Pointer(title)), 16)
}
func main() {
	runtime.LockOSThread()
	dir, err := os.UserCacheDir()
	if err != nil {
		alert("Unable to access local app data.")
		return
	}
	dir = filepath.Join(dir, "PasteMedia", "Chroma")
	file := filepath.Join(dir, "Chroma.html")
	if os.MkdirAll(dir, 0700) != nil || os.WriteFile(file, app, 0600) != nil {
		alert("Cannot save Chroma in the local app data folder.")
		return
	}
	w := webview.NewWithOptions(webview.WebViewOptions{DataPath: filepath.Join(dir, "Profile"), AutoFocus: true, WindowOptions: webview.WindowOptions{Title: "Chroma — CMYK Palette Studio", Width: 1200, Height: 780, Center: true, IconId: 2}})
	if w == nil {
		alert("Please install Microsoft Edge WebView2 Runtime and reopen Chroma.")
		return
	}
	defer w.Destroy()
	u := url.URL{Scheme: "file", Path: "/" + filepath.ToSlash(file)}
	w.Navigate(u.String())
	w.Run()
}
