import "./Dashboard.css";

import {
  FaRupeeSign,
  FaCalendarCheck,
  FaUsers,
  FaEnvelope,
} from "react-icons/fa";

function Dashboard() {

  const stats = [

    {
      title: "Revenue",
      value: "₹4,82,500",
      icon: <FaRupeeSign />,
      color: "revenue",
    },

    {
      title: "Bookings",
      value: "126",
      icon: <FaCalendarCheck />,
      color: "booking",
    },

    {
      title: "Customers",
      value: "284",
      icon: <FaUsers />,
      color: "customer",
    },

    {
      title: "Enquiries",
      value: "47",
      icon: <FaEnvelope />,
      color: "enquiry",
    },

  ];

  return (

    <div className="dashboard">

      {/* ================= HEADER ================= */}

      <div className="dashboard-header">

        <div>

          <h1>

            Dashboard

          </h1>

          <p>

            Welcome back, Rajat 👋

          </p>

        </div>

      </div>

      {/* ================= STATS ================= */}

      <section className="dashboard-stats">

        {

          stats.map((item,index)=>(

            <div
              className="dashboard-card"
              key={index}
            >

              <div className={`card-icon ${item.color}`}>

                {item.icon}

              </div>

              <div className="card-content">

                <h2>

                  {item.value}

                </h2>

                <p>

                  {item.title}

                </p>

              </div>

            </div>

          ))

        }

      </section>
            {/* ================= MAIN SECTION ================= */}

      <section className="dashboard-main">

        {/* Revenue Overview */}

        <div className="dashboard-box">

          <div className="box-header">

            <h2>

              Revenue Overview

            </h2>

            <button>

              Monthly

            </button>

          </div>

          <div className="chart-placeholder">

            <div className="chart-icon">

              📈

            </div>

            <h3>

              Revenue Analytics

            </h3>

            <p>

              Charts will appear here after backend integration.

            </p>

          </div>

        </div>

        {/* Booking Status */}

        <div className="dashboard-box">

          <div className="box-header">

            <h2>

              Booking Status

            </h2>

          </div>

          <div className="status-list">

            <div className="status-item">

              <span>

                Completed

              </span>

              <strong>

                82

              </strong>

            </div>

            <div className="status-item">

              <span>

                Pending

              </span>

              <strong>

                28

              </strong>

            </div>

            <div className="status-item">

              <span>

                In Progress

              </span>

              <strong>

                11

              </strong>

            </div>

            <div className="status-item">

              <span>

                Cancelled

              </span>

              <strong>

                05

              </strong>

            </div>

          </div>

        </div>

      </section>
            {/* ================= RECENT DATA ================= */}

      <section className="dashboard-tables">

        {/* ================= RECENT BOOKINGS ================= */}

        <div className="dashboard-box">

          <div className="box-header">

            <h2>

              Recent Bookings

            </h2>

            <button>

              View All

            </button>

          </div>

          <div className="table-responsive">

            <table className="dashboard-table">

              <thead>

                <tr>

                  <th>Booking ID</th>

                  <th>Customer</th>

                  <th>Service</th>

                  <th>Amount</th>

                  <th>Status</th>

                </tr>

              </thead>

              <tbody>

                <tr>

                  <td>#HG1021</td>

                  <td>Rajat Ranjan</td>

                  <td>Interior Painting</td>

                  <td>₹18,500</td>

                  <td>

                    <span className="status completed">

                      Completed

                    </span>

                  </td>

                </tr>

                <tr>

                  <td>#HG1022</td>

                  <td>Amit Kumar</td>

                  <td>Exterior Painting</td>

                  <td>₹22,000</td>

                  <td>

                    <span className="status progress">

                      In Progress

                    </span>

                  </td>

                </tr>

                <tr>

                  <td>#HG1023</td>

                  <td>Rahul Singh</td>

                  <td>Texture Painting</td>

                  <td>₹15,400</td>

                  <td>

                    <span className="status pending">

                      Pending

                    </span>

                  </td>

                </tr>

              </tbody>

            </table>

          </div>

        </div>

        {/* ================= RECENT ENQUIRIES ================= */}

        <div className="dashboard-box">

          <div className="box-header">

            <h2>

              Recent Enquiries

            </h2>

            <button>

              View All

            </button>

          </div>

          <div className="table-responsive">

            <table className="dashboard-table">

              <thead>

                <tr>

                  <th>Name</th>

                  <th>Service</th>

                  <th>City</th>

                  <th>Status</th>

                </tr>

              </thead>

              <tbody>

                <tr>

                  <td>Rajat Ranjan</td>

                  <td>Interior Painting</td>

                  <td>Patna</td>

                  <td>

                    <span className="status pending">

                      Pending

                    </span>

                  </td>

                </tr>

                <tr>

                  <td>Amit Kumar</td>

                  <td>Exterior Painting</td>

                  <td>Bengaluru</td>

                  <td>

                    <span className="status progress">

                      Contacted

                    </span>

                  </td>

                </tr>

                <tr>

                  <td>Rahul Singh</td>

                  <td>Texture Painting</td>

                  <td>Delhi</td>

                  <td>

                    <span className="status completed">

                      Converted

                    </span>

                  </td>

                </tr>

              </tbody>

            </table>

          </div>

        </div>

      </section>
            {/* ================= ACTIVITY ================= */}

      <section className="dashboard-box">

        <div className="box-header">

          <h2>

            Latest Activity

          </h2>

        </div>

        <div className="activity-list">

          <div className="activity-item">

            <div className="activity-dot completed"></div>

            <div>

              <h4>

                New Booking Received

              </h4>

              <p>

                Rajat Ranjan booked an Interior Painting service.

              </p>

            </div>

          </div>

          <div className="activity-item">

            <div className="activity-dot progress"></div>

            <div>

              <h4>

                Painter Assigned

              </h4>

              <p>

                Amit Kumar assigned to Booking #HG1022.

              </p>

            </div>

          </div>

          <div className="activity-item">

            <div className="activity-dot pending"></div>

            <div>

              <h4>

                New Enquiry

              </h4>

              <p>

                Rahul Singh requested a texture painting quotation.

              </p>

            </div>

          </div>

        </div>

      </section>

    </div>

  );

}

export default Dashboard;