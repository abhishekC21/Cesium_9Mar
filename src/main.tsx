import ReactDOM from "react-dom/client";
import "cesium/Build/Cesium/Widgets/widgets.css";
import "./styles.css";
import App from "./App";
import { AppStoreProvider } from "./store/store";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <AppStoreProvider>
    <App />
  </AppStoreProvider>,
);
