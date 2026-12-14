import { redirect } from "next/navigation";

/** Legacy create route — marketing Hero now creates + opens Studio directly. */
export default function LegacyHomeRedirect() {
  redirect("/");
}
