import { createFileRoute } from "@tanstack/react-router";

import { CSuitePage } from "../components/csuite/CSuitePage";

export const Route = createFileRoute("/_chat/c-suite")({
  component: CSuitePage,
});
