package app.tsuzuku;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.MotionEvent;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

/** Shows the page packed inside the app, keeps its data, and reads and writes the files the user picks. */
public class MainActivity extends Activity {
    private static final int SAVE = 1, OPEN = 2, PICTURE = 3;
    private static final String HOME = "https://appassets.androidplatform.net/"; // never leaves the phone, see shouldInterceptRequest
    private static final List<String> SITES = Arrays.asList("graphql.anilist.co", "s4.anilist.co", "api.tvmaze.com", "static.tvmaze.com");
    private WebView web;
    private final ExecutorService files = Executors.newSingleThreadExecutor(), net = Executors.newFixedThreadPool(2);
    private String bars = "";
    private boolean paused, left;
    private volatile boolean follow; // the page wants every finger move until the finger lifts

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        float best = 60; // some phones hold a WebView at 60
        for (float r : getWindowManager().getDefaultDisplay().getSupportedRefreshRates()) best = Math.max(best, r);
        android.view.WindowManager.LayoutParams p = getWindow().getAttributes();
        p.preferredRefreshRate = best;
        getWindow().setAttributes(p);
        show();
    }

    /** Sideways for the sheets, with the status bar away for more rows. Everything else stays upright. */
    private void side(boolean on) {
        setRequestedOrientation(on ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | (on ? View.SYSTEM_UI_FLAG_FULLSCREEN : View.SYSTEM_UI_FLAG_LAYOUT_STABLE));
    }
    @JavascriptInterface public void turn(boolean on) { runOnUiThread(() -> side(on)); }
    @JavascriptInterface public void follow() { follow = true; }

    private void show() {
        side(false); // a new page starts upright
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B121B);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(this, "Phone");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String url = r.getUrl().toString();
                return url.startsWith(HOME) ? local(r.getUrl().getPath().substring(1)) : null;
            }
            @Override public void onPageFinished(WebView v, String url) { if (v == web) v.evaluateJavascript(bars, null); }
            /** If Android kills the page to free memory, build a new one instead of closing the app. */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                Log.w("Tsuzuku", "page process gone, rebuilding");
                if (v == web && !isFinishing()) { show(); v.destroy(); }
                return true;
            }
        });
        web.setOnTouchListener((v, e) -> {
            if (e.getActionMasked() != MotionEvent.ACTION_MOVE) follow = false;
            else if (follow) { float d = getResources().getDisplayMetrics().density; web.evaluateJavascript("follow(" + e.getX() / d + "," + e.getY() / d + ")", null); }
            return false;
        });
        web.setOnApplyWindowInsetsListener((v, in) -> {
            float d = getResources().getDisplayMetrics().density;
            int bottom = in.getSystemWindowInsetBottom(), bar = in.getStableInsetBottom();
            boolean keys = bottom > bar + 100 * d;
            android.view.ViewGroup.MarginLayoutParams m = (android.view.ViewGroup.MarginLayoutParams) v.getLayoutParams();
            if (m.bottomMargin != (keys ? bottom : 0)) { m.bottomMargin = keys ? bottom : 0; v.setLayoutParams(m); } // the page shrinks above the keyboard
            bars = "window.bars&&bars(" + in.getSystemWindowInsetTop() / d + "," + bar / d + "," + keys + "," + in.getSystemWindowInsetLeft() / d + "," + in.getSystemWindowInsetRight() / d + ")";
            web.evaluateJavascript(bars, null);
            return in;
        });
        setContentView(web);
        web.loadUrl(HOME + "index.html");
    }

    /** The page and its pictures: "c/..." are posters saved on this phone, the rest is packed in the app. */
    private WebResourceResponse local(String path) {
        String type = path.endsWith(".html") ? "text/html" : path.endsWith(".webp") ? "image/webp" : path.endsWith(".jpg") ? "image/jpeg" : "font/ttf";
        try {
            InputStream in = path.startsWith("c/") ? new FileInputStream(poster(path.substring(2))) : getAssets().open(path);
            return new WebResourceResponse(type, "utf-8", 200, "OK", Collections.singletonMap("Cache-Control", path.endsWith(".html") ? "no-store" : "max-age=31536000"), in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not here", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
    }

    private File poster(String name) throws IOException {
        if (!name.matches("[a-z0-9-]+\\.jpg")) throw new IOException("bad name");
        File d = new File(getFilesDir(), "posters");
        d.mkdirs();
        return new File(d, name);
    }

    private SharedPreferences prefs() { return getSharedPreferences("page", MODE_PRIVATE); }
    @JavascriptInterface public String get(String key) { return prefs().getString(key, null); }
    /** Returns only when it is safely on the phone. */
    @JavascriptInterface public boolean keep(String key, String json) { return prefs().edit().putString(key, json).commit(); }

    // ---- files the user picks
    /** Text or base64. Held in a file first: it survives if Android closes us while the file picker is open. */
    @JavascriptInterface public void save(String name, String mime, String data, boolean base64) {
        try (FileOutputStream o = new FileOutputStream(new File(getFilesDir(), "pending"))) { o.write(base64 ? Base64.decode(data, Base64.DEFAULT) : data.getBytes("UTF-8")); }
        catch (IOException e) { tell("toast", "There is no room on the phone to make the file."); return; }
        runOnUiThread(() -> pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).putExtra(Intent.EXTRA_TITLE, name).setType(mime), SAVE));
    }
    @JavascriptInterface public void open() { runOnUiThread(() -> pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), OPEN)); }
    @JavascriptInterface public void picture(String name) {
        keep("picture", name);
        runOnUiThread(() -> pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*"), PICTURE));
    }

    private void pick(Intent i, int code) {
        try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), code); }
        catch (Exception e) { tell("toast", "No file app was found on this phone."); }
    }

    /** Calls a page function with text values, from any thread. */
    private void tell(String fn, String... args) {
        StringBuilder b = new StringBuilder(fn).append('(');
        for (int i = 0; i < args.length; i++) b.append(i > 0 ? "," : "").append(args[i] == null ? "null" : JSONObject.quote(args[i]));
        runOnUiThread(() -> web.evaluateJavascript(b.append(')').toString(), null));
    }

    private static byte[] read(InputStream in, int limit) throws IOException {
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        for (int n; (n = in.read(buf)) > 0; ) { all.write(buf, 0, n); if (all.size() > limit) throw new IOException("too large"); }
        return all.toByteArray();
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (result != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        files.execute(() -> {
            try {
                if (code == SAVE) {
                    try (InputStream in = new FileInputStream(new File(getFilesDir(), "pending")); OutputStream out = getContentResolver().openOutputStream(uri, "wt")) { out.write(read(in, 100_000_000)); }
                    tell("saved");
                } else try (InputStream in = getContentResolver().openInputStream(uri)) {
                    if (code == OPEN) tell("opened", Base64.encodeToString(read(in, 60_000_000), Base64.NO_WRAP));
                    else { String n = get("picture"); keepPoster(n, read(in, 40_000_000)); tell("pictured", n); }
                }
            } catch (Exception e) {
                Log.w("Tsuzuku", "file", e);
                tell("toast", code == SAVE ? "The file could not be saved." : "That file could not be read.");
            }
        });
    }

    /** The automatic copy in Download/Tsuzuku, one file that is written over. Needs Android 10. */
    @JavascriptInterface public void auto(final String text) {
        files.execute(() -> {
            if (Build.VERSION.SDK_INT < 29) return;
            String at = prefs().getString("auto-uri", null);
            if (at == null || !write(Uri.parse(at), text)) try { // first time, or the file was deleted
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, "tsuzuku-auto-backup.json");
                v.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, "Download/Tsuzuku");
                Uri made = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (made == null || !write(made, text)) return;
                keep("auto-uri", made.toString());
            } catch (Exception e) { Log.w("Tsuzuku", "automatic backup", e); return; }
            tell("autoSaved");
        });
    }

    private boolean write(Uri uri, String text) {
        try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) { out.write(text.getBytes("UTF-8")); return true; }
        catch (Exception e) { return false; }
    }

    // ---- posters
    private void keepPoster(String name, byte[] raw) throws IOException {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(raw, 0, raw.length, o);
        if (o.outWidth < 1) throw new IOException("not a picture");
        o.inJustDecodeBounds = false;
        o.inSampleSize = Math.max(1, Math.min(o.outWidth / 400, o.outHeight / 560));
        Bitmap b = BitmapFactory.decodeByteArray(raw, 0, raw.length, o);
        if (b == null) throw new IOException("not a picture");
        if (b.getWidth() > 480) b = Bitmap.createScaledBitmap(b, 480, Math.max(1, b.getHeight() * 480 / b.getWidth()), true);
        try (FileOutputStream f = new FileOutputStream(poster(name))) { b.compress(Bitmap.CompressFormat.JPEG, 85, f); }
    }
    @JavascriptInterface public String posterData(String name) {
        try (InputStream in = new FileInputStream(poster(name))) { return Base64.encodeToString(read(in, 5_000_000), Base64.NO_WRAP); } catch (IOException e) { return null; }
    }
    @JavascriptInterface public boolean setPoster(String name, String base64) {
        try { keepPoster(name, Base64.decode(base64, Base64.DEFAULT)); return true; } catch (Exception e) { return false; }
    }

    // ---- the only online part: poster and release dates for one title
    private byte[] fetch(String address, String body) throws IOException {
        URL url = new URL(address);
        if (!"https".equals(url.getProtocol()) || !SITES.contains(url.getHost())) throw new IOException("site not allowed");
        HttpURLConnection c = (HttpURLConnection) url.openConnection();
        c.setConnectTimeout(12000);
        c.setReadTimeout(20000);
        c.setRequestProperty("User-Agent", "Mozilla/5.0 (Android)");
        c.setRequestProperty("Accept", "*/*");
        if (body != null) {
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            try (OutputStream o = c.getOutputStream()) { o.write(body.getBytes("UTF-8")); }
        }
        try {
            if (c.getResponseCode() != 200) throw new IOException("answer " + c.getResponseCode());
            try (InputStream in = c.getInputStream()) { return read(in, 20_000_000); }
        } finally { c.disconnect(); }
    }
    @JavascriptInterface public void net(String id, String url, String body) {
        net.execute(() -> { String got = null; try { got = new String(fetch(url, body), "UTF-8"); } catch (Exception e) { Log.w("Tsuzuku", "online " + e.getMessage()); if ("answer 429".equals(e.getMessage())) got = "429"; } tell("netDone", id, got); });
    }
    @JavascriptInterface public void posterFrom(String id, String name, String url) {
        net.execute(() -> { String got = null; try { keepPoster(name, fetch(url, null)); got = name; } catch (Exception e) { Log.w("Tsuzuku", "poster " + e.getMessage()); } tell("netDone", id, got); });
    }

    @Override public void onBackPressed() { web.evaluateJavascript("back()", went -> { if (!"true".equals(went)) moveTaskToBack(true); }); }
    @Override protected void onStop() { left = true; web.evaluateJavascript("autoBackup()", null); super.onStop(); }
    @Override protected void onPause() { WebView w = web; paused = true; w.evaluateJavascript("toTop()", x -> { if (paused && w == web) w.onPause(); }); super.onPause(); } // the page sleeps only after it went to the top
    @Override protected void onResume() { super.onResume(); paused = false; web.onResume(); if (left) web.evaluateJavascript("toTop()", null); left = false; }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
