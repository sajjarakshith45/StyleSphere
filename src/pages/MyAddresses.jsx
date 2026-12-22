
import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/myAddresses.css";

const ADDRESSES_KEY = "stylesphere-addresses";

const emptyAddress = {
  fullName: "",
  phone: "",
  pincode: "",
  address: "",
  locality: "",
  city: "",
  state: "",
  landmark: "",
  addressType: "Home",
};

const readAddresses = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(ADDRESSES_KEY) || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const createId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `address-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const MyAddresses = () => {
  const { user } = useAuth();

  const [addresses, setAddresses] = useState(readAddresses);
  const [form, setForm] = useState(emptyAddress);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        ADDRESSES_KEY,
        JSON.stringify(addresses)
      );
    } catch {
      setError(
        "Unable to save addresses. Check your browser storage space."
      );
    }
  }, [addresses]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "phone" || name === "pincode"
          ? value.replace(/\D/g, "").slice(
              0,
              name === "phone" ? 10 : 6
            )
          : value,
    }));
  };

  const openAddForm = () => {
    setForm(emptyAddress);
    setEditingId(null);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEditForm = (address) => {
    setForm({
      ...emptyAddress,
      ...address,
    });
    setEditingId(address.id);
    setError("");
    setNotice("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyAddress);
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.fullName.trim()) {
      setError("Please enter the recipient's full name.");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    const requiredFields = [
      ["address", "Please enter your house number and street."],
      ["locality", "Please enter your area or locality."],
      ["city", "Please enter your city."],
      ["state", "Please enter your state."],
    ];

    for (const [field, message] of requiredFields) {
      if (!form[field].trim()) {
        setError(message);
        return;
      }
    }

    const normalizedAddress = {
      ...form,
      fullName: form.fullName.trim(),
      address: form.address.trim(),
      locality: form.locality.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      landmark: form.landmark.trim(),
    };

    if (editingId) {
      setAddresses((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? { ...item, ...normalizedAddress }
            : item
        )
      );
      setNotice("Address updated successfully.");
    } else {
      const newAddress = {
        ...normalizedAddress,
        id: createId(),
        isDefault: addresses.length === 0,
      };

      setAddresses((previous) => [...previous, newAddress]);
      setNotice("Address added successfully.");
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyAddress);
  };

  const deleteAddress = (id) => {
    const target = addresses.find((item) => item.id === id);

    if (
      !target ||
      !window.confirm("Are you sure you want to delete this address?")
    ) {
      return;
    }

    const remaining = addresses.filter((item) => item.id !== id);

    if (target.isDefault && remaining.length > 0) {
      remaining[0] = {
        ...remaining[0],
        isDefault: true,
      };
    }

    setAddresses(remaining);
    setNotice("Address deleted successfully.");
    setError("");

    if (editingId === id) {
      cancelForm();
    }
  };

  const setDefaultAddress = (id) => {
    setAddresses((previous) =>
      previous.map((item) => ({
        ...item,
        isDefault: item.id === id,
      }))
    );
    setNotice("Default delivery address updated.");
    setError("");
  };

  return (
    <main className="ss-address-page container py-5">
      <div className="ss-address-heading">
        <div>
          <span className="ss-address-eyebrow">
            YOUR ACCOUNT
          </span>
          <h1>My Addresses</h1>
          <p>
            Manage your saved delivery addresses for a smoother
            checkout experience.
          </p>
        </div>

        <Link
          to="/profile"
          className="ss-address-back-button"
        >
          <i
            className="bi bi-arrow-left me-2"
            aria-hidden="true"
          />
          My Account
        </Link>
      </div>

      {notice && (
        <div
          className="ss-address-notice"
          role="status"
        >
          <i
            className="bi bi-check-circle-fill"
            aria-hidden="true"
          />
          {notice}
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>
      )}

      {error && (
        <div className="ss-address-error" role="alert">
          <i
            className="bi bi-exclamation-circle-fill"
            aria-hidden="true"
          />
          {error}
        </div>
      )}

      <div className="ss-address-toolbar">
        <div>
          <h2>Saved Addresses</h2>
          <p>
            {addresses.length}{" "}
            {addresses.length === 1 ? "address" : "addresses"} saved
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            className="ss-address-add-button"
            onClick={openAddForm}
          >
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Add New Address
          </button>
        )}
      </div>

      {showForm && (
        <section className="ss-address-form-card">
          <div className="ss-address-form-heading">
            <div>
              <span className="ss-address-eyebrow">
                DELIVERY DETAILS
              </span>
              <h2>
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>
            </div>

            <button
              type="button"
              className="ss-address-close"
              onClick={cancelForm}
              aria-label="Close address form"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="ss-address-form-grid">
              <div className="ss-address-field">
                <label htmlFor="fullName">Full Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={form.fullName}
                  onChange={updateField}
                  placeholder="Recipient's full name"
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </div>

              <div className="ss-address-field">
                <label htmlFor="phone">Mobile Number *</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={updateField}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  maxLength={10}
                  required
                />
              </div>

              <div className="ss-address-field ss-address-full">
                <label htmlFor="address">
                  House No. / Building / Street *
                </label>
                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={updateField}
                  placeholder="Flat, house number, building and street"
                  autoComplete="address-line1"
                  maxLength={200}
                  required
                />
              </div>

              <div className="ss-address-field ss-address-full">
                <label htmlFor="locality">Area / Locality *</label>
                <input
                  id="locality"
                  name="locality"
                  value={form.locality}
                  onChange={updateField}
                  placeholder="Area, colony or locality"
                  autoComplete="address-line2"
                  maxLength={120}
                  required
                />
              </div>

              <div className="ss-address-field">
                <label htmlFor="pincode">PIN Code *</label>
                <input
                  id="pincode"
                  name="pincode"
                  inputMode="numeric"
                  value={form.pincode}
                  onChange={updateField}
                  placeholder="6-digit PIN code"
                  autoComplete="postal-code"
                  maxLength={6}
                  required
                />
              </div>

              <div className="ss-address-field">
                <label htmlFor="city">City *</label>
                <input
                  id="city"
                  name="city"
                  value={form.city}
                  onChange={updateField}
                  placeholder="Your city"
                  autoComplete="address-level2"
                  maxLength={100}
                  required
                />
              </div>

              <div className="ss-address-field">
                <label htmlFor="state">State *</label>
                <input
                  id="state"
                  name="state"
                  value={form.state}
                  onChange={updateField}
                  placeholder="Your state"
                  autoComplete="address-level1"
                  maxLength={100}
                  required
                />
              </div>

              <div className="ss-address-field">
                <label htmlFor="landmark">
                  Landmark (Optional)
                </label>
                <input
                  id="landmark"
                  name="landmark"
                  value={form.landmark}
                  onChange={updateField}
                  placeholder="Nearby landmark"
                  maxLength={120}
                />
              </div>

              <div className="ss-address-field ss-address-full">
                <label>Address Type *</label>
                <div className="ss-address-type-options">
                  {["Home", "Work", "Other"].map((type) => (
                    <label
                      key={type}
                      className={`ss-address-type-option ${
                        form.addressType === type ? "active" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="addressType"
                        value={type}
                        checked={form.addressType === type}
                        onChange={updateField}
                      />
                      <i
                        className={
                          type === "Home"
                            ? "bi bi-house"
                            : type === "Work"
                              ? "bi bi-briefcase"
                              : "bi bi-geo-alt"
                        }
                        aria-hidden="true"
                      />
                      {type}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="ss-address-form-actions">
              <button
                type="button"
                className="ss-address-cancel-button"
                onClick={cancelForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="ss-address-save-button"
              >
                <i
                  className="bi bi-check2 me-2"
                  aria-hidden="true"
                />
                {editingId ? "Save Changes" : "Save Address"}
              </button>
            </div>
          </form>
        </section>
      )}

      {addresses.length === 0 && !showForm ? (
        <section className="ss-address-empty">
          <div className="ss-address-empty-icon">
            <i className="bi bi-geo-alt" aria-hidden="true" />
          </div>

          <h2>No saved addresses yet</h2>
          <p>
            Add your delivery address to make your next purchase
            quicker and easier.
          </p>

          <button
            type="button"
            className="ss-address-save-button"
            onClick={openAddForm}
          >
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Add Your First Address
          </button>
        </section>
      ) : (
        <div className="ss-address-list">
          {addresses.map((address) => (
            <article
              className="ss-address-card"
              key={address.id}
            >
              <div className="ss-address-card-top">
                <div className="ss-address-card-title">
                  <span className="ss-address-type-icon">
                    <i
                      className={
                        address.addressType === "Work"
                          ? "bi bi-briefcase"
                          : address.addressType === "Home"
                            ? "bi bi-house"
                            : "bi bi-geo-alt"
                      }
                      aria-hidden="true"
                    />
                  </span>

                  <div>
                    <h3>{address.addressType || "Address"}</h3>
                    <span className="ss-address-recipient">
                      {address.fullName}
                    </span>
                  </div>
                </div>

                {address.isDefault && (
                  <span className="ss-address-default-badge">
                    <i
                      className="bi bi-check-circle-fill me-1"
                      aria-hidden="true"
                    />
                    DEFAULT
                  </span>
                )}
              </div>

              <div className="ss-address-details">
                <p>
                  {address.address}, {address.locality}
                </p>

                {address.landmark && (
                  <p>Landmark: {address.landmark}</p>
                )}

                <p>
                  {address.city}, {address.state} -{" "}
                  {address.pincode}
                </p>

                <p className="ss-address-phone">
                  <i
                    className="bi bi-telephone me-2"
                    aria-hidden="true"
                  />
                  {address.phone}
                </p>
              </div>

              <div className="ss-address-card-actions">
                {!address.isDefault && (
                  <button
                    type="button"
                    className="ss-address-action"
                    onClick={() => setDefaultAddress(address.id)}
                  >
                    Set as Default
                  </button>
                )}

                <button
                  type="button"
                  className="ss-address-action"
                  onClick={() => openEditForm(address)}
                >
                  <i
                    className="bi bi-pencil me-1"
                    aria-hidden="true"
                  />
                  Edit
                </button>

                <button
                  type="button"
                  className="ss-address-action ss-address-delete"
                  onClick={() => deleteAddress(address.id)}
                >
                  <i
                    className="bi bi-trash3 me-1"
                    aria-hidden="true"
                  />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default MyAddresses;
