import { JSX } from "react";
import { useNavigate } from "react-router-dom";

export const NotFound = (): JSX.Element => {
  const navigate = useNavigate();

  return (
    <div className="not-found">
      <h1 className="not-found-code">404</h1>
      <h2 className="not-found-title">Page Not Found</h2>
      <button className="not-found-button" onClick={() => navigate("/")}>
        Go Back Home
      </button>
    </div>
  );
};
