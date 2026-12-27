import { useRef } from "react";
import { WebView } from "react-native-webview";
import { handleGameRequest, html } from "./ganga-document";

const source = { html };

export function Ganga() {
  const view = useRef<WebView<object>>(null);
  return (
    <WebView<object>
      ref={view}
      source={source}
      style={{ flex: 1 }}
      originWhitelist={["*"]}
      onShouldStartLoadWithRequest={({ url }) => url === "about:blank"}
      geolocationEnabled={false}
      allowFileAccess={false}
      onMessage={async ({ nativeEvent }) => {
        const reply = await handleGameRequest(JSON.parse(nativeEvent.data));
        view.current?.injectJavaScript(`window.postMessage(${JSON.stringify(reply)}, "*");true;`);
      }}
    />
  );
}
