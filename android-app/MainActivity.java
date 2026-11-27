package io.github.asvpxlucas.trivela;

import android.graphics.Color;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

/**
 * O jogo ocupa a tela inteira, com as barras de status e de gestos transparentes
 * sobre o fundo creme, em todas as versões do Android (no 15 em diante isso já é
 * obrigatório). Ícones das barras escuros ("light" = fundo claro). O jogo desconta
 * as barras com as variáveis --safe-area-inset-* que o Capacitor injeta.
 */
public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SystemBarStyle light = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT);
        EdgeToEdge.enable(this, light, light);
        super.onCreate(savedInstanceState);
    }
}
