package com.sdasantasi.church;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/** Shows the website that is packed inside the app, and adds the parts that only Android can provide. */
public class MainActivity extends Activity {
    private static final int SAVE_FILE = 1;
    /** The styles use CSS features that arrived in this version. */
    private static final int OLDEST_WEBVIEW = 111;

    private FrameLayout root;
    private WebView web;
    private View fullScreen;
    private WebChromeClient.CustomViewCallback fullScreenCallback;
    private String pendingText;
    private String pendingAsset;
    private final Screen screen = new Screen();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.WHITE);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "SantasiApp");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(screen);

        if (state == null || web.restoreState(state) == null) web.loadUrl(Assets.START);

        int version = Assets.chromeVersion(s.getUserAgentString());
        if (version > 0 && version < OLDEST_WEBVIEW) askForUpdate();
    }

    private void askForUpdate() {
        new AlertDialog.Builder(this)
            .setTitle("Update needed")
            .setMessage("This app needs a newer version of Android System WebView to look right. The update is free in the Play Store.")
            .setPositiveButton("Update", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface d, int which) {
                    openOutside(Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview"));
                }
            })
            .setNegativeButton("Not now", null)
            .show();
    }

    private void openOutside(Uri uri) {
        boolean email = "mailto".equals(uri.getScheme());
        try {
            startActivity(new Intent(email ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, email ? "No email app is set up on this phone. Copy the address instead." : "No app on this phone can open that link", Toast.LENGTH_LONG).show();
        }
    }

    /** Answers the app's own addresses from its files. Outside links open in the phone's browser or another app. */
    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!Assets.HOST.equals(uri.getHost())) return null;
            String file = Assets.fileFor(uri.getPath());
            Map<String, String> headers = new HashMap<String, String>();
            headers.put("Cache-Control", "no-cache");
            if (file != null) {
                try {
                    String mime = Assets.mimeType(file);
                    return new WebResourceResponse(mime, Assets.isText(mime) ? "utf-8" : null, 200, "OK", headers, getAssets().open(file));
                } catch (IOException missing) {
                    // Falls through to 404.
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", headers, new ByteArrayInputStream(new byte[0]));
        }

        // Overrides the Android 7 (API 24) method. The annotation is left out because the app compiles against API 23.
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (!request.isForMainFrame() || Assets.HOST.equals(request.getUrl().getHost())) return false;
            openOutside(request.getUrl());
            return true;
        }
    }

    /** Full-screen video. */
    private class Screen extends WebChromeClient {
        @Override
        public void onShowCustomView(View view, CustomViewCallback callback) {
            if (fullScreen != null) {
                callback.onCustomViewHidden();
                return;
            }
            fullScreen = view;
            fullScreenCallback = callback;
            view.setBackgroundColor(Color.BLACK);
            root.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            web.setVisibility(View.GONE);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }

        @Override
        public void onHideCustomView() {
            if (fullScreen == null) return;
            root.removeView(fullScreen);
            fullScreen = null;
            web.setVisibility(View.VISIBLE);
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
            fullScreenCallback.onCustomViewHidden();
        }
    }

    /** Called from src/utils/android.ts. */
    private class Bridge {
        @JavascriptInterface
        public void share(final String title, final String text) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, title).putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(send, "Share"));
                }
            });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("SDA Santasi", text));
                }
            });
        }

        @JavascriptInterface
        public void saveFile(final String name, final String mimeType, final String text) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingText = text;
                    pendingAsset = null;
                    askWhereToSave(name, mimeType);
                }
            });
        }

        /** Saves a copy of a file that is part of the app, such as sheet music. */
        @JavascriptInterface
        public void saveAsset(final String path, final String name, final String mimeType) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingText = null;
                    pendingAsset = Assets.fileFor(path);
                    askWhereToSave(name, mimeType);
                }
            });
        }

        private void askWhereToSave(final String name, final String mimeType) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    Intent create = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mimeType).putExtra(Intent.EXTRA_TITLE, name);
                    try {
                        startActivityForResult(create, SAVE_FILE);
                    } catch (ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this, "This phone cannot save files", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != SAVE_FILE) return;
        String text = pendingText;
        String asset = pendingAsset;
        pendingText = null;
        pendingAsset = null;
        if (result != RESULT_OK || data == null || data.getData() == null || (text == null && asset == null)) return;
        try (InputStream in = text != null ? new ByteArrayInputStream(text.getBytes("UTF-8")) : getAssets().open(asset);
             OutputStream out = getContentResolver().openOutputStream(data.getData())) {
            byte[] part = new byte[8192];
            for (int n; (n = in.read(part)) > 0; ) out.write(part, 0, n);
            Toast.makeText(this, "File saved", Toast.LENGTH_SHORT).show();
        } catch (IOException e) {
            Toast.makeText(this, "The file could not be saved", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    public void onBackPressed() {
        if (fullScreen != null) screen.onHideCustomView();
        else if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onPause() {
        // Stops music and video when the person leaves the app.
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override
    protected void onDestroy() {
        root.removeAllViews();
        web.destroy();
        super.onDestroy();
    }
}
