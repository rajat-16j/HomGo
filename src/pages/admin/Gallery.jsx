import { useMemo, useState } from "react";
import {
  FaImages,
  FaStar,
  FaLayerGroup,
  FaSearch,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaPaintRoller
} from "react-icons/fa";

import "./Gallery.css";

function Gallery() {

  /* =====================================================
     GALLERY DATA
  ===================================================== */

  const [gallery, setGallery] = useState([
    {
      id: "IMG001",
      title: "Modern Living Room",
      category: "Interior",
      location: "Bengaluru",
      image: "/images/gallery/interior-1.jpg",
      featured: true,
      status: "Published"
    },

    {
      id: "IMG002",
      title: "Luxury Bedroom",
      category: "Interior",
      location: "Chennai",
      image: "/images/gallery/interior-2.jpg",
      featured: true,
      status: "Published"
    },

    {
      id: "IMG003",
      title: "Premium Exterior",
      category: "Exterior",
      location: "Bengaluru",
      image: "/images/gallery/exterior-1.jpg",
      featured: false,
      status: "Published"
    },

    {
      id: "IMG004",
      title: "Modern Texture Wall",
      category: "Texture",
      location: "Hyderabad",
      image: "/images/gallery/texture-1.jpg",
      featured: true,
      status: "Published"
    },

    {
      id: "IMG005",
      title: "Luxury Wall Texture",
      category: "Texture",
      location: "Pune",
      image: "/images/gallery/texture-2.jpg",
      featured: false,
      status: "Published"
    },

    {
      id: "IMG006",
      title: "House Exterior Finish",
      category: "Exterior",
      location: "Chennai",
      image: "/images/gallery/exterior-2.jpg",
      featured: true,
      status: "Published"
    },

    {
      id: "IMG007",
      title: "Waterproof Coating",
      category: "Waterproof",
      location: "Bengaluru",
      image: "/images/gallery/waterproof-1.jpg",
      featured: false,
      status: "Published"
    },

    {
      id: "IMG008",
      title: "Premium Interior Finish",
      category: "Interior",
      location: "Mumbai",
      image: "/images/gallery/interior-3.jpg",
      featured: false,
      status: "Draft"
    }
  ]);


  /* =====================================================
     STATES
  ===================================================== */

  const [search, setSearch] = useState("");

  const [category, setCategory] =
    useState("All");

  const [activeImage, setActiveImage] =
    useState(null);

  const [activeIndex, setActiveIndex] =
    useState(0);


  /* =====================================================
     FILTER
  ===================================================== */

  const filteredGallery = useMemo(() => {

    return gallery.filter((item) => {

      const keyword =
        search.toLowerCase().trim();

      const matchesSearch =
        item.title
          .toLowerCase()
          .includes(keyword) ||

        item.category
          .toLowerCase()
          .includes(keyword) ||

        item.location
          .toLowerCase()
          .includes(keyword);

      const matchesCategory =
        category === "All" ||
        item.category === category;

      return (
        matchesSearch &&
        matchesCategory
      );

    });

  }, [gallery, search, category]);


  /* =====================================================
     STATS
  ===================================================== */

  const totalImages =
    gallery.length;

  const featuredImages =
    gallery.filter(
      item => item.featured
    ).length;

  const categories =
    new Set(
      gallery.map(
        item => item.category
      )
    ).size;


  /* =====================================================
     DELETE
  ===================================================== */

  const deleteImage = (id) => {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this image?"
      );

    if (!confirmDelete) return;

    setGallery(prev =>
      prev.filter(
        item => item.id !== id
      )
    );

  };


  /* =====================================================
     OPEN IMAGE
  ===================================================== */

  const openPreview = (item) => {

    const index =
      filteredGallery.findIndex(
        image => image.id === item.id
      );

    setActiveIndex(index);
    setActiveImage(item);

  };


  /* =====================================================
     NEXT IMAGE
  ===================================================== */

  const nextImage = () => {

    if (!filteredGallery.length)
      return;

    const next =
      (activeIndex + 1) %
      filteredGallery.length;

    setActiveIndex(next);
    setActiveImage(
      filteredGallery[next]
    );

  };


  /* =====================================================
     PREVIOUS IMAGE
  ===================================================== */

  const previousImage = () => {

    if (!filteredGallery.length)
      return;

    const previous =
      (activeIndex - 1 +
        filteredGallery.length) %
      filteredGallery.length;

    setActiveIndex(previous);
    setActiveImage(
      filteredGallery[previous]
    );

  };


  return (

    <div className="gallery-page">


      {/* =================================================
          HEADER
      ================================================= */}

      <div className="gallery-header">

        <div>

          <div className="gallery-title-row">

            <div className="gallery-title-icon">

              <FaImages />

            </div>

            <div>

              <h1>
                Gallery
              </h1>

              <p>
                Manage and showcase HomGo painting projects.
              </p>

            </div>

          </div>

        </div>


        <button className="add-gallery-btn">

          <FaPlus />

          Add Image

        </button>

      </div>


      {/* =================================================
          STATS
      ================================================= */}

      <div className="gallery-stats">


        <div className="gallery-stat-card">

          <div className="gallery-stat-icon blue">

            <FaImages />

          </div>

          <div>

            <span>
              Total Images
            </span>

            <strong>
              {totalImages}
            </strong>

          </div>

        </div>


        <div className="gallery-stat-card">

          <div className="gallery-stat-icon yellow">

            <FaStar />

          </div>

          <div>

            <span>
              Featured
            </span>

            <strong>
              {featuredImages}
            </strong>

          </div>

        </div>


        <div className="gallery-stat-card">

          <div className="gallery-stat-icon purple">

            <FaLayerGroup />

          </div>

          <div>

            <span>
              Categories
            </span>

            <strong>
              {categories}
            </strong>

          </div>

        </div>


        <div className="gallery-stat-card">

          <div className="gallery-stat-icon green">

            <FaPaintRoller />

          </div>

          <div>

            <span>
              Published
            </span>

            <strong>
              {
                gallery.filter(
                  item =>
                    item.status === "Published"
                ).length
              }
            </strong>

          </div>

        </div>

      </div>


      {/* =================================================
          TOOLBAR
      ================================================= */}

      <div className="gallery-toolbar">


        <div className="gallery-search">

          <FaSearch />

          <input
            type="text"
            placeholder="Search projects, location..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

        </div>


        <div className="gallery-filters">

          {[
            "All",
            "Interior",
            "Exterior",
            "Texture",
            "Waterproof"
          ].map((item) => (

            <button
              key={item}
              className={
                category === item
                  ? "gallery-filter active"
                  : "gallery-filter"
              }
              onClick={() =>
                setCategory(item)
              }
            >

              {item}

            </button>

          ))}

        </div>

      </div>


      {/* =================================================
          GALLERY GRID
      ================================================= */}

      <div className="gallery-grid">

        {filteredGallery.length > 0 ? (

          filteredGallery.map(
            (item, index) => (

              <article
                className={
                  `gallery-item ${
                    index % 7 === 0
                      ? "gallery-item-large"
                      : ""
                  }`
                }
                key={item.id}
              >

                <div className="gallery-image-wrapper">


                  <img
                    src={item.image}
                    alt={item.title}
                    className="gallery-image"
                  />


                  {/* FEATURED */}

                  {item.featured && (

                    <span className="featured-badge">

                      <FaStar />

                      Featured

                    </span>

                  )}


                  {/* CATEGORY */}

                  <span className="gallery-category">

                    {item.category}

                  </span>


                  {/* HOVER */}

                  <div className="gallery-hover">


                    <button
                      className="gallery-view-btn"
                      onClick={() =>
                        openPreview(item)
                      }
                      title="View"
                    >

                      <FaEye />

                    </button>


                    <button
                      className="gallery-edit-btn"
                      title="Edit"
                    >

                      <FaEdit />

                    </button>


                    <button
                      className="gallery-delete-btn"
                      title="Delete"
                      onClick={() =>
                        deleteImage(item.id)
                      }
                    >

                      <FaTrash />

                    </button>

                  </div>

                </div>


                {/* CARD INFO */}

                <div className="gallery-item-info">

                  <div>

                    <h3>
                      {item.title}
                    </h3>

                    <p>
                      {item.location}
                    </p>

                  </div>

                  <span
                    className={
                      item.status === "Published"
                        ? "gallery-status published"
                        : "gallery-status draft"
                    }
                  >

                    {item.status}

                  </span>

                </div>

              </article>

            )

          )

        ) : (

          <div className="gallery-empty">

            <div>

              <FaImages />

            </div>

            <h3>
              No images found
            </h3>

            <p>
              Try changing your search or category filter.
            </p>

          </div>

        )}

      </div>


      {/* =================================================
          IMAGE PREVIEW MODAL
      ================================================= */}

      {activeImage && (

        <div
          className="gallery-modal"
          onClick={() =>
            setActiveImage(null)
          }
        >

          <button
            className="gallery-modal-close"
            onClick={() =>
              setActiveImage(null)
            }
          >

            <FaTimes />

          </button>


          <button
            className="gallery-modal-prev"
            onClick={(e) => {
              e.stopPropagation();
              previousImage();
            }}
          >

            <FaChevronLeft />

          </button>


          <div
            className="gallery-modal-content"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <img
              src={activeImage.image}
              alt={activeImage.title}
            />

            <div className="gallery-modal-info">

              <div>

                <span>
                  {activeImage.category}
                </span>

                <h2>
                  {activeImage.title}
                </h2>

                <p>
                  {activeImage.location}
                </p>

              </div>

              {activeImage.featured && (

                <strong>

                  <FaStar />

                  Featured Project

                </strong>

              )}

            </div>

          </div>


          <button
            className="gallery-modal-next"
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
          >

            <FaChevronRight />

          </button>

        </div>

      )}

    </div>

  );

}

export default Gallery;