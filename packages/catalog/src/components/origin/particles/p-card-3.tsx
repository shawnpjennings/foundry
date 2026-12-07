// Origin UI (coss ui) particle p-card-3 — @coss/p-card-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCard3`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@foundry/catalog/components/origin/card";
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Form } from "@foundry/catalog/components/origin/form";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader className="border-b">
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>Enter email and password to login</CardDescription>
      </CardHeader>
      <CardPanel>
        <Form className="flex w-full flex-col gap-4">
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input placeholder="Enter your email" type="email" />
          </Field>
          <Field>
            <FieldLabel>Password</FieldLabel>
            <Input placeholder="Enter your password" type="password" />
          </Field>
          <Button className="w-full" type="submit">
            Login
          </Button>
        </Form>
      </CardPanel>
      <CardFooter className="border-t">
        <div className="flex gap-1 text-muted-foreground text-xs">
          <Icon name="shield-alert" data-foundry-icon="decorative" className="size-3 h-lh shrink-0" />
          <p>The information you enter is encrypted and stored securely.</p>
        </div>
      </CardFooter>
    </Card>
  );
}

export { Particle as PCard3 };
