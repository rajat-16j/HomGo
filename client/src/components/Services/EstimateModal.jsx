import { useState, useEffect, useMemo } from "react";
import "./EstimateModal.css";

function EstimateModal({ service, onClose }) {

  /* ===========================
      STATES
  =========================== */

  const [area, setArea] = useState("");

  const [packageType, setPackageType] =
    useState("economy");

  const [brand, setBrand] =
    useState("");

  const [paint, setPaint] =
    useState("");

  const [wallCondition, setWallCondition] =
    useState("newWall");

  /* ===========================
      DEFAULT BRAND
  =========================== */

  useEffect(() => {

    const brands = Object.keys(
      service.packages[packageType].brands
    );

    if (brands.length > 0) {

      setBrand(brands[0]);

    }

  }, [packageType, service]);

  /* ===========================
      DEFAULT PAINT
  =========================== */

  useEffect(() => {

    if (!brand) return;

    const paints =
      service.packages[packageType].brands[brand];

    if (paints && paints.length > 0) {

      setPaint(paints[0]);

    }

  }, [brand, packageType, service]);

  /* ===========================
      RATES
  =========================== */

  const packageRate =
    service.packages[packageType].rate;

  const wallRate =
    service.wallConditionCharges[wallCondition];

  /* ===========================
      CALCULATION
  =========================== */

  const estimate = useMemo(() => {

    const sqft = Number(area);

    if (!sqft || sqft <= 0) {

      return {

        sqft: 0,

        packageRate,

        paintingCost: 0,

        wallPreparation: 0,

        total: 0

      };

    }

    const paintingCost =
      sqft * packageRate;

    const wallPreparation =
      sqft * wallRate;

    const total =
      Math.round(
        paintingCost +
        wallPreparation
      );

    return {

      sqft,

      packageRate,

      paintingCost,

      wallPreparation,

      total

    };

  }, [

    area,

    packageRate,

    wallRate

  ]);

  /* ===========================
      JSX START
  =========================== */

  return (

    <div className="estimate-overlay">

      <div className="estimate-modal">

        {/* Header */}

        <div className="estimate-header">

          <div>

            <h2>{service.name}</h2>

            <p>
              Instant Cost Calculator
            </p>

          </div>

          <button

            className="close-btn"

            onClick={onClose}

          >

            ✕

          </button>

        </div>

        {/* Form */}

        <div className="estimate-body">
                      {/* ================= AREA ================= */}

          <div className="form-group">

            <label>Area (sq.ft)</label>

            <input
              type="number"
              placeholder="Enter Area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            />

          </div>

          {/* ================= PACKAGE ================= */}

          <div className="form-group">

            <label>Package</label>

            <select
              value={packageType}
              onChange={(e) =>
                setPackageType(e.target.value)
              }
            >

              <option value="economy">
                Economy
              </option>

              <option value="advanced">
                Advanced
              </option>

              <option value="luxury">
                Luxury
              </option>

              <option value="ultraLuxury">
                Ultra Luxury
              </option>

            </select>

          </div>

          {/* ================= BRAND ================= */}

          <div className="form-group">

            <label>Paint Brand</label>

            <select
              value={brand}
              onChange={(e) =>
                setBrand(e.target.value)
              }
            >

              {Object.keys(
                service.packages[packageType].brands
              ).map((item) => (

                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>

              ))}

            </select>

          </div>

          {/* ================= PAINT ================= */}

          <div className="form-group">

            <label>Paint Product</label>

            <select
              value={paint}
              onChange={(e) =>
                setPaint(e.target.value)
              }
            >

              {service.packages[packageType].brands[
                brand
              ]?.map((item) => (

                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>

              ))}

            </select>

          </div>

          {/* ================= WALL CONDITION ================= */}

          <div className="form-group">

            <label>Wall Condition</label>

            <select
              value={wallCondition}
              onChange={(e) =>
                setWallCondition(e.target.value)
              }
            >

              <option value="newWall">
                New Wall
              </option>

              <option value="repainting">
                Repainting
              </option>

              <option value="crackedWall">
                Cracked Wall
              </option>

              <option value="dampWall">
                Damp Wall
              </option>

              <option value="waterDamage">
                Water Damage
              </option>

            </select>

          </div>

        </div>

        {/* ================= SUMMARY ================= */}

        <div className="estimate-summary">

          <h3>
            Estimate Summary
          </h3>

          <div className="summary-row">

            <span>Package</span>

            <strong>

              {packageType === "economy"
                ? "Economy"
                : packageType === "advanced"
                ? "Advanced"
                : packageType === "luxury"
                ? "Luxury"
                : "Ultra Luxury"}

            </strong>

          </div>

          <div className="summary-row">

            <span>Paint Brand</span>

            <strong>{brand}</strong>

          </div>

          <div className="summary-row">

            <span>Paint Product</span>

            <strong>{paint}</strong>

          </div>

          <div className="summary-row">

            <span>Area</span>

            <strong>

              {estimate.sqft} sq.ft

            </strong>

          </div>

          <div className="summary-row">

            <span>Rate</span>

            <strong>

              ₹{estimate.packageRate}/sq.ft

            </strong>

          </div>

          <div className="summary-row total">

            <span>Estimated Price</span>

            <strong>

              ₹{estimate.total.toLocaleString()}

            </strong>

          </div>

          <div className="service-extra">

            <div>

              <span>Warranty</span>

              <strong>

                {service.warranty[packageType]}

              </strong>

            </div>

            <div>

              <span>Completion</span>

              <strong>

                {service.completionTime[packageType]}

              </strong>

            </div>

          </div>

          <button className="book-inspection-btn">

            📅 Book Free Inspection

          </button>

          <p className="estimate-note">

            *This estimate is approximate.
            Final pricing may vary after
            the site inspection.

          </p>

        </div>
              </div>

    </div>

  );

}

export default EstimateModal;