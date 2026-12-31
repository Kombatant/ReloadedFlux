import "@arco-design/web-react/dist/css/arco.css"
// Arco's imperative dialogs and notifications need React 19's client renderer.
import "@arco-design/web-react/es/_util/react-19-adapter"
import ReactDOM from "react-dom/client"
import { RouterProvider } from "react-router/dom"
import { registerSW } from "virtual:pwa-register"

import "simplebar-react/dist/simplebar.min.css"

import "./index.css"
import "./styles/tokens.css"
import "./styles/arco-overrides.css"
import "./styles/raised-controls.css"
import router from "./routes"
import { registerLanguages } from "./utils/highlighter"
import "./theme.css"

if ("serviceWorker" in navigator) {
  if (import.meta.env.DEV) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(registrations.map((registration) => registration.unregister()))
    } catch (error) {
      console.error("Failed to unregister service workers in development:", error)
    }
  } else {
    registerSW()
  }
}

registerLanguages()

ReactDOM.createRoot(document.querySelector("#root")).render(<RouterProvider router={router} />)
