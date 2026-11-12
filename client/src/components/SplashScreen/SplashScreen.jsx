import "./SplashScreen.css";

function SplashScreen() {
  return (
    <div className="splash">

      <div className="paint-roll"></div>

      <div className="paint-top-left"></div>
      <div className="paint-top-right"></div>
      <div className="paint-bottom-left"></div>
      <div className="paint-bottom-right"></div>

      <div className="paint-drip drip1"></div>
      <div className="paint-drip drip2"></div>
      <div className="paint-drip drip3"></div>

      <div className="logo-content">
        <h1>homGo</h1>

        <p>
          <span>Home Services Reimagined</span>
        </p>
      </div>

    </div>
  );
}

export default SplashScreen;