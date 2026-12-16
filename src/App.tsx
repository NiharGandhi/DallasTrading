import React from "react";
import Home from "./components/home/home";
import WhatsAppWidget from "./components/common/whatsapp-widget/WhatsAppWidget";

function App() {
  return (
    <React.Fragment>
      <Home />
      <WhatsAppWidget />
    </React.Fragment>
  );
}

export default App;
