package app.aisled.mobile;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Local plugin behind "Save .txt": opens Android's system file picker
        // (ACTION_CREATE_DOCUMENT) and writes the list into the chosen file.
        registerPlugin(SaveFilePlugin.class);
        // Local plugin behind the finished-list button: lists installed
        // customer-card apps and opens the one chosen in the layout editor.
        registerPlugin(CardAppPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
