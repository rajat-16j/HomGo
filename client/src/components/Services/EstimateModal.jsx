import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import "./EstimateModal.css";

function EstimateModal({ service, onClose }) {
  const [area, setArea] = useState("");
  const [packageType, setPackageType] = useState("economy");
  const [brand, setBrand] = useState("");
  const [paint, setPaint] = useState("");
  const [wallCondition, setWallCondition] = useState("newWall");

  // Keep the selected service's default brand in sync with its package.
  useEffect(() => {
    const brands = Object.keys(service.packages[packageType].brands || {});
    setBrand(brands[0] || "");
  }, [packageType, service]);

  // Keep the selected paint product in sync with the selected brand.
  useEffect(() => {
    if (!brand) {
      setPaint("");
      return;
    }

    const paints = service.packages[packageType].brands?.[brand] || [];
    setPaint(paints[0] || "");
  }, [brand, packageType, service]);

  // Lock background page scrolling while the modal is open.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const packageRate = service.packages[packageType].rate;
  const wallRate = service.wallConditionCharges[wallCondition];

  const estimate = useMemo(() => {
    const sqft = Number(area);

    if (!sqft || sqft <= 0) {
      return {
        sqft: 0,
        packageRate,
        paintingCost: 0,
        wallPreparation: 0,
        total: 0,
      };
    }

    const paintingCost = sqft * packageRate;
    const wallPreparation = sqft * wallRate;
    const total = Math.round(paintingCost + wallPreparation);

    return {
      sqft,
      packageRate,
      paintingCost,
      wallPreparation,
      total,
    };
  }, [area, packageRate, wallRate]);

  // IMPORTANT: Portal renders the modal directly under <body>.
  // This prevents the ServicePage section animation/transform from
  // changing the fixed modal's positioning on mobile.
  return createPortal(
    <div
      className="estimate-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="estimate-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="estimate-modal-title"
      >
        <div className="estimate-header">
          <div>
            <h2 id="estimate-modal-title">{service.name}</h2>
            <p>Instant Cost Calculator</p>
          </div>

          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close estimate calculator"
          >
            ✕
          </button>
        </div>

        <div className="estimate-body">
          <div className="form-group">
            <label htmlFor="estimate-area">Area (sq.ft)</label>
            <input
              id="estimate-area"
              type="number"
              min="1"
              inputMode="decimal"
              placeholder="Enter area"
              value={area}
              onChange={(event) => setArea(event.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="estimate-package">Package</label>
            <select
              id="estimate-package"
              value={packageType}
              onChange={(event) => setPackageType(event.target.value)}
            >
              <option value="economy">Economy</option>
              <option value="advanced">Advanced</option>
              <option value="luxury">Luxury</option>
              <option value="ultraLuxury">Ultra Luxury</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="estimate-brand">Paint Brand</label>
            <select
              id="estimate-brand"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
            >
              {Object.keys(service.packages[packageType].brands || {}).map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="estimate-paint">Paint Product</label>
            <select
              id="estimate-paint"
              value={paint}
              onChange={(event) => setPaint(event.target.value)}
            >
              {(service.packages[packageType].brands?.[brand] || []).map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="estimate-wall-condition">Wall Condition</label>
            <select
              id="estimate-wall-condition"
              value={wallCondition}
              onChange={(event) => setWallCondition(event.target.value)}
            >
              <option value="newWall">New Wall</option>
              <option value="repainting">Repainting</option>
              <option value="crackedWall">Cracked Wall</option>
              <option value="dampWall">Damp Wall</option>
              <option value="waterDamage">Water Damage</option>
            </select>
          </div>
        </div>

        <div className="estimate-summary">
          <h3>Estimate Summary</h3>

          <div className="summary-row">
            <span>Package</span>
            <strong>
              {{
                economy: "Economy",
                advanced: "Advanced",
                luxury: "Luxury",
                ultraLuxury: "Ultra Luxury",
              }[packageType]}
            </strong>
          </div>

          <div className="summary-row">
            <span>Paint Brand</span>
            <strong>{brand || "—"}</strong>
          </div>

          <div className="summary-row">
            <span>Paint Product</span>
            <strong>{paint || "—"}</strong>
          </div>

          <div className="summary-row">
            <span>Area</span>
            <strong>{estimate.sqft.toLocaleString()} sq.ft</strong>
          </div>

          <div className="summary-row">
            <span>Rate</span>
            <strong>₹{estimate.packageRate}/sq.ft</strong>
          </div>

          <div className="summary-row total">
            <span>Estimated Price</span>
            <strong>₹{estimate.total.toLocaleString("en-IN")}</strong>
          </div>

          <div className="service-extra">
            <div>
              <span>Warranty</span>
              <strong>{service.warranty[packageType]}</strong>
            </div>
            <div>
              <span>Completion</span>
              <strong>{service.completionTime[packageType]}</strong>
            </div>
          </div>

          <button type="button" className="book-inspection-btn">
            📅 Book Free Inspection
          </button>

          <p className="estimate-note">
            *This estimate is approximate. Final pricing may vary after the site inspection.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default EstimateModal;
