import React from "react";
import { useNavigate } from "react-router-dom";
import { FiLock } from "react-icons/fi";
import { Button, Card } from "../../ui";

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "80vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
      }}
    >
      <Card
        style={{
          maxWidth: "420px",
          textAlign: "center",
          padding: "32px 24px",
        }}
      >
        <div style={{ marginBottom: "16px", color: "#ef4444" }}>
          <FiLock size={48} />
        </div>

        <h2 style={{ marginBottom: "8px", fontSize: "1.5rem" }}>
          Access Denied
        </h2>

        <p style={{ color: "rgba(255, 255, 255, 0.7)", marginBottom: "24px" }}>
          You do not have the required permissions to access this page or resource.
        </p>

        <Button onClick={() => navigate("/dashboard")} variant="primary">
          Return to Dashboard
        </Button>
      </Card>
    </div>
  );
};

export default Unauthorized;
