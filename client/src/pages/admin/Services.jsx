
import "./Services.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaPaintRoller,
  FaCheckCircle,
  FaStar,
  FaLayerGroup,
  FaPlus,
  FaSearch,
  FaEye,
  FaEdit,
  FaTrash,
  FaTimes,
} from "react-icons/fa";
import API_URL from "../../config/api";

const SERVICES_API_URL = `${API_URL}/services`;

const emptyForm = {
  name: "",
  description: "",
  price: "",
  unit: "sq.ft",
};

const sampleServices = [
  {
    id: "SER001",
    name: "Interior Painting",
    category: "Interior",
    price: 8,
    unit: "sq.ft",
    brand: "Asian Paints",
    status: "Active",
    description: "Professional interior painting service",
    sample: true,
  },
  {
    id: "SER002",
    name: "Exterior Painting",
    category: "Exterior",
    price: 10,
    unit: "sq.ft",
    brand: "Berger Paints",
    status: "Active",
    description: "Professional exterior painting service",
    sample: true,
  },
  {
    id: "SER003",
    name: "Texture Painting",
    category: "Texture",
    price: 25,
    unit: "sq.ft",
    brand: "Nerolac",
    status: "Featured",
    description: "Decorative texture painting service",
    sample: true,
  },
  {
    id: "SER004",
    name: "Wall Putty",
    category: "Preparation",
    price: 5,
    unit: "sq.ft",
    brand: "JK Cement",
    status: "Inactive",
    description: "Wall preparation and putty service",
    sample: true,
  },
  {
    id: "SER005",
    name: "Waterproof Coating",
    category: "Waterproofing",
    price: 18,
    unit: "sq.ft",
    brand: "Dr. Fixit",
    status: "Active",
    description: "Professional waterproof coating service",
    sample: true,
  },
];

const inferCategory = (name = "") => {
  const value = name.toLowerCase();

  if (value.includes("interior")) return "Interior";
  if (value.includes("exterior")) return "Exterior";
  if (value.includes("texture")) return "Texture";
  if (value.includes("putty")) return "Preparation";

  if (
    value.includes("waterproof") ||
    value.includes("water proof")
  ) {
    return "Waterproofing";
  }

  return "Other";
};

const normalizeService = (service, index) => ({
  ...service,
  id: service._id || service.id || `SER${index + 1}`,
  name: service.name || "Untitled Service",
  description: service.description || "Professional painting service",
  price: Number(service.price ?? 0),
  unit: service.unit || "sq.ft",
  category: service.category || inferCategory(service.name),
  brand: service.brand || "—",
  status: service.status || "Active",
  sample: false,
});

function Services() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // ==========================================
  // FETCH SERVICES FROM MONGODB
  // ==========================================

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(SERVICES_API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch services."
        );
      }

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.services)
        ? data.services
        : Array.isArray(data.data)
        ? data.data
        : [];

      setServices(list.map(normalizeService));
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the backend. Check whether the server is running."
      );
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  // ==========================================
  // FILTER OPTIONS
  // ==========================================

  const categories = useMemo(() => {
    return [
      ...new Set([
        "Interior",
        "Exterior",
        "Texture",
        "Preparation",
        "Waterproofing",
        ...services.map((service) => service.category),
      ]),
    ].filter(Boolean);
  }, [services]);

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredServices = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return services.filter((service) => {
      const matchesSearch = [
        service.name,
        service.description,
        service.category,
        service.brand,
      ].some((value) =>
        String(value || "").toLowerCase().includes(keyword)
      );

      const matchesCategory =
        category === "All Categories" ||
        service.category === category;

      const matchesStatus =
        status === "All Status" ||
        service.status === status;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [services, search, category, status]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredServices.length / itemsPerPage)
  );

  const paginatedServices = filteredServices.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, category, status]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const stats = useMemo(() => ({
    total: services.length,
    active: services.filter(
      (service) => service.status === "Active"
    ).length,
    featured: services.filter(
      (service) => service.status === "Featured"
    ).length,
    categories: new Set(
      services.map((service) => service.category)
    ).size,
  }), [services]);

  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const openEdit = (service) => {
    if (service.sample) {
      setError(
        "This is a demo service, not a saved database record. Add it through the form to create a real record."
      );
      return;
    }

    setEditing(service);
    setForm({
      name: service.name || "",
      description: service.description || "",
      price: String(service.price ?? ""),
      unit: service.unit || "sq.ft",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ==========================================
  // CLOSE FORM
  // ==========================================

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditing(null);
    setError("");
  };

  // ==========================================
  // CREATE OR UPDATE SERVICE
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const name = form.name.trim();
    const description = form.description.trim();
    const price = Number(form.price);

    if (!name || !description) {
      setError("Service name and description are required.");
      return;
    }

    if (
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Enter a valid price of zero or more.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = Boolean(editing);
      const serviceId = editing?._id || editing?.id;

      const response = await fetch(
        isEditing
          ? `${SERVICES_API_URL}/${serviceId}`
          : SERVICES_API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description,
            price,
            unit: form.unit,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message ||
            `Unable to ${isEditing ? "update" : "create"} service.`
        );
      }

      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);

      setSuccess(
        data.message ||
          (isEditing
            ? "Service updated successfully."
            : "Service created successfully.")
      );

      await loadServices();
    } catch (err) {
      setError(
        err.message ||
          "Unable to save service. Check your backend connection."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // DELETE SERVICE
  // ==========================================

  const handleDelete = async (service) => {
    if (service.sample) {
      setError(
        "This is a demo service and cannot be deleted from the database."
      );
      return;
    }

    const serviceId = service._id || service.id;

    if (
      !serviceId ||
      !window.confirm(
        `Are you sure you want to delete "${service.name}"?`
      )
    ) {
      return;
    }

    setDeletingId(serviceId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${SERVICES_API_URL}/${serviceId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Unable to delete service."
        );
      }

      setSuccess("Service deleted successfully.");
      await loadServices();
    } catch (err) {
      setError(err.message || "Unable to delete service.");
    } finally {
      setDeletingId("");
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="services">
      {/* HEADER */}

      <div className="services-header">
        <div>
          <h1>Services</h1>
          <p>
            Manage all painting services available in HomGo.
          </p>
        </div>

        <button
          type="button"
          className="add-service-btn"
          onClick={openAdd}
        >
          <FaPlus />
          <span>Add Service</span>
        </button>
      </div>

      {error && !showForm && (
        <div className="services-alert error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="services-alert success" role="status">
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <section className="services-stats">
        <div className="admin-service-card">
          <div className="admin-service-icon total">
            <FaPaintRoller />
          </div>
          <div className="admin-service-content">
            <h2>{stats.total}</h2>
            <p>Total Services</p>
          </div>
        </div>

        <div className="admin-service-card">
          <div className="admin-service-icon active">
            <FaCheckCircle />
          </div>
          <div className="admin-service-content">
            <h2>{stats.active}</h2>
            <p>Active Services</p>
          </div>
        </div>

        <div className="admin-service-card">
          <div className="admin-service-icon featured">
            <FaStar />
          </div>
          <div className="admin-service-content">
            <h2>{stats.featured}</h2>
            <p>Featured Services</p>
          </div>
        </div>

        <div className="admin-service-card">
          <div className="admin-service-icon category">
            <FaLayerGroup />
          </div>
          <div className="admin-service-content">
            <h2>{stats.categories}</h2>
            <p>Categories</p>
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTERS */}

      <section className="services-toolbar">
        <div className="admin-services-search">
          <FaSearch className="admin-search-icon" />
          <input
            type="text"
            placeholder="Search service, category or brand..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search services"
          />
        </div>

        <div className="services-filters">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            <option>All Categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by status"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Featured</option>
            <option>Inactive</option>
          </select>

          <button
            type="button"
            className="add-service-btn"
            onClick={openAdd}
          >
            <FaPlus />
            <span>Add Service</span>
          </button>
        </div>
      </section>

      {/* SERVICES TABLE */}

      <section className="services-box">
        <div className="table-responsive">
          <table className="services-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Service</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Starting Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="no-services">
                    Loading services...
                  </td>
                </tr>
              ) : paginatedServices.length > 0 ? (
                paginatedServices.map((service) => (
                  <tr key={service._id || service.id}>
                    <td className="service-id">
                      {service._id
                        ? service._id.slice(-6).toUpperCase()
                        : service.id}
                    </td>

                    <td>
                      <div className="admin-service-info">
                        <h4>{service.name}</h4>
                        <span>{service.description}</span>
                      </div>
                    </td>

                    <td>
                      <span className="category-text">
                        {service.category}
                      </span>
                    </td>

                    <td>{service.brand}</td>

                    <td>
                      <strong className="service-price">
                        ₹{service.price} / {service.unit}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`service-status ${service.status.toLowerCase()}`}
                      >
                        <span className="status-dot" />
                        {service.status}
                      </span>
                    </td>

                    <td>
                      <div className="service-actions">
                        <button
                          type="button"
                          className="service-action view"
                          title="View Service"
                          aria-label={`View ${service.name}`}
                          onClick={() => setViewing(service)}
                        >
                          <FaEye />
                        </button>

                        <button
                          type="button"
                          className="service-action edit"
                          title="Edit Service"
                          aria-label={`Edit ${service.name}`}
                          onClick={() => openEdit(service)}
                        >
                          <FaEdit />
                        </button>

                        <button
                          type="button"
                          className="service-action delete"
                          title="Delete Service"
                          aria-label={`Delete ${service.name}`}
                          disabled={
                            deletingId ===
                            (service._id || service.id)
                          }
                          onClick={() => handleDelete(service)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-services">
                    No services found. Click "Add Service" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* PAGINATION */}

      <div className="services-pagination">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() =>
            setCurrentPage((page) => Math.max(1, page - 1))
          }
        >
          Previous
        </button>

        {Array.from(
          { length: totalPages },
          (_, index) => index + 1
        ).map((page) => (
          <button
            type="button"
            key={page}
            className={currentPage === page ? "current-page" : ""}
            onClick={() => setCurrentPage(page)}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() =>
            setCurrentPage((page) =>
              Math.min(totalPages, page + 1)
            )
          }
        >
          Next
        </button>
      </div>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div
          className="service-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <section
            className="service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-form-title"
          >
            <div className="service-modal-header">
              <div>
                <span className="service-modal-eyebrow">
                  HOMGO SERVICE MANAGEMENT
                </span>

                <h2 id="service-form-title">
                  {editing ? "Edit Service" : "Add New Service"}
                </h2>

                <p>
                  Enter the service details below.
                </p>
              </div>

              <button
                type="button"
                className="service-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <FaTimes />
              </button>
            </div>

            {error && (
              <div className="services-alert error" role="alert">
                {error}
              </div>
            )}

            <form className="service-form" onSubmit={handleSubmit}>
              <label>
                Service Name <span>*</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Interior Painting"
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Description <span>*</span>
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe the service..."
                  rows={4}
                  maxLength={1000}
                  required
                />
              </label>

              <div className="service-form-row">
                <label>
                  Starting Price (₹) <span>*</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        price: event.target.value,
                      }))
                    }
                    placeholder="e.g. 8"
                    required
                  />
                </label>

                <label>
                  Unit <span>*</span>
                  <select
                    value={form.unit}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        unit: event.target.value,
                      }))
                    }
                  >
                    <option value="sq.ft">sq.ft</option>
                    <option value="room">room</option>
                    <option value="job">job</option>
                    <option value="unit">unit</option>
                  </select>
                </label>
              </div>

              <p className="service-form-note">
                Name, description, price and unit will be saved to
                your MongoDB database. Category, brand and status are
                not currently part of your Service schema.
              </p>

              <div className="service-form-actions">
                <button
                  type="button"
                  className="service-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-service-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Save Changes"
                    : "Create Service"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* VIEW SERVICE MODAL */}

      {viewing && (
        <div
          className="service-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setViewing(null);
            }
          }}
        >
          <section
            className="service-modal service-view-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-view-title"
          >
            <div className="service-modal-header">
              <div>
                <span className="service-modal-eyebrow">
                  SERVICE DETAILS
                </span>
                <h2 id="service-view-title">{viewing.name}</h2>
              </div>

              <button
                type="button"
                className="service-modal-close"
                onClick={() => setViewing(null)}
                aria-label="Close service details"
              >
                <FaTimes />
              </button>
            </div>

            <p>{viewing.description}</p>

            <p>
              <strong>Starting Price:</strong> ₹{viewing.price} /{" "}
              {viewing.unit}
            </p>

            <p>
              <strong>Category:</strong> {viewing.category}
            </p>

            <p>
              <strong>Brand:</strong> {viewing.brand}
            </p>

            <p>
              <strong>Status:</strong> {viewing.status}
            </p>

            <button
              type="button"
              className="add-service-btn"
              onClick={() => setViewing(null)}
            >
              Close
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default Services;
