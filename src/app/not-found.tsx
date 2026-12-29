import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-20"><h1 className="h1">Page not found</h1><p className="mt-4"><Link className="link" href="/">Return to the overview</Link></p></div>;
}
