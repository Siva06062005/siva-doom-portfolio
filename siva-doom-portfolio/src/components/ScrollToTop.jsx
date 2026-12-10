import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    const rawPath = pathname.replace("/", "").toLowerCase();
    const sectionRoutes = ["about", "skills", "projects", "certificates", "experience", "contact"];
    if (!sectionRoutes.includes(rawPath)) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant"
      });
    }
  }, [pathname]);

  return null;
}
