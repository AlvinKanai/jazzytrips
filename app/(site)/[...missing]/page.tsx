import { notFound } from "next/navigation";
// Any unknown address shows the friendly page inside the site's own frame.
export const dynamicParams = true;
export default function Missing() {
  notFound();
}
