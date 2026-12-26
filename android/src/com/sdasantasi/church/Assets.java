package com.sdasantasi.church;

import java.util.Locale;

/** Decides which file inside the app answers an address. Plain Java, so it can be tested without a phone. */
final class Assets {
    /** Google reserves this host for apps, so it can never be a real website. */
    static final String HOST = "appassets.androidplatform.net";
    static final String START = "https://" + HOST + "/";

    private Assets() {}

    /** The file for a path such as "/bible/kjv/john.json". Page addresses such as "/hymns/108" open the app itself. */
    static String fileFor(String path) {
        String p = path == null ? "" : path;
        while (p.startsWith("/")) p = p.substring(1);
        if (p.contains("..")) return null;
        String last = p.substring(p.lastIndexOf('/') + 1);
        return last.contains(".") ? "www/" + p : "www/index.html";
    }

    static String mimeType(String file) {
        String ext = file.substring(file.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (ext) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "mp3": return "audio/mpeg";
            case "mp4": return "video/mp4";
            case "pdf": return "application/pdf";
            default: return "application/octet-stream";
        }
    }

    static boolean isText(String mime) {
        return mime.startsWith("text/") || mime.endsWith("json") || mime.endsWith("+xml");
    }

    /** The version number in "Chrome/126.0.6478.71", or 0 if it is missing. */
    static int chromeVersion(String userAgent) {
        int at = userAgent == null ? -1 : userAgent.indexOf("Chrome/");
        if (at < 0) return 0;
        int n = 0;
        for (int i = at + 7; i < userAgent.length() && Character.isDigit(userAgent.charAt(i)); i++) n = n * 10 + userAgent.charAt(i) - '0';
        return n;
    }
}
