import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type RoleRestrictedCardProps = {
  title: string;
  description: string;
};

// Shared fallback when a dashboard block is hidden by role policy.
export function RoleRestrictedCard({
  title,
  description,
}: RoleRestrictedCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>Access Restricted</AlertTitle>
          <AlertDescription>
            Your current role does not have permission to view this section.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}