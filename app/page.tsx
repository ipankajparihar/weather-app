

import { redirect } from "next/navigation";
import { FRONTEND_ROUTES } from "./shared/constant";

export default function RootPage() {
  redirect(FRONTEND_ROUTES.AUTH_LOGIN);
}
