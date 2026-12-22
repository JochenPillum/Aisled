package app.aisled.mobile;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * "Save .txt" in the app.
 *
 * Opens Android's system file picker (Storage Access Framework,
 * ACTION_CREATE_DOCUMENT) so the user browses to a folder, sees the suggested
 * file name and confirms — then the text is written straight into the chosen
 * file. No storage permission is needed, and the file lands wherever the user
 * picked (Downloads, Documents, Drive, ...), not in a hidden app folder.
 */
@CapacitorPlugin(name = "SaveFile")
public class SaveFilePlugin extends Plugin {

    /** Text waiting for the picker to come back; one save runs at a time. */
    private String pendingText = "";

    @PluginMethod
    public void save(PluginCall call) {
        String data = call.getString("data");
        String filename = call.getString("filename", "shopping-list.txt");
        if (data == null) {
            call.reject("Missing data");
            return;
        }
        pendingText = data;

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_TITLE, filename);
        startActivityForResult(call, intent, "saveResult");
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }
        String text = pendingText;
        pendingText = "";

        Intent data = result.getData();
        Uri uri = data != null ? data.getData() : null;
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            // Back pressed in the file picker: nothing was saved, not an error.
            JSObject cancelled = new JSObject();
            cancelled.put("saved", false);
            call.resolve(cancelled);
            return;
        }

        try {
            OutputStream out;
            try {
                // "wt" truncates a file the user chose to overwrite.
                out = getContext().getContentResolver().openOutputStream(uri, "wt");
            } catch (Exception notSupported) {
                out = getContext().getContentResolver().openOutputStream(uri);
            }
            if (out == null) {
                throw new IllegalStateException("The picked file could not be opened for writing.");
            }
            try {
                out.write(text.getBytes(StandardCharsets.UTF_8));
                out.flush();
            } finally {
                out.close();
            }
        } catch (Exception error) {
            call.reject("Could not save the file: " + error.getMessage(), error);
            return;
        }

        JSObject saved = new JSObject();
        saved.put("saved", true);
        saved.put("uri", uri.toString());
        call.resolve(saved);
    }
}
