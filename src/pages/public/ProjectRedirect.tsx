import { Navigate, useParams } from "react-router-dom";
import { projectPopupPath } from "@/data/projects";

/** Old project-page addresses (/projects/<slug>) now open that project's popup on the Projects page. */
export default function ProjectRedirect() {
  const { slug = "" } = useParams();
  return <Navigate to={projectPopupPath(slug)} replace />;
}
