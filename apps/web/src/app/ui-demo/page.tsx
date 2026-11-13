import { Button } from "@tickets/ui/components/button";
import { Badge } from "@tickets/ui/components/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@tickets/ui/components/card";
import { Input } from "@tickets/ui/components/input";
import { Label } from "@tickets/ui/components/label";
import { Separator } from "@tickets/ui/components/separator";

const palette = [
  { name: "wine", shades: ["bg-wine-500", "bg-wine-700", "bg-wine-900"] },
  { name: "gold", shades: ["bg-gold-300", "bg-gold-500", "bg-gold-700"] },
  { name: "petrol", shades: ["bg-petrol-500", "bg-petrol-700", "bg-petrol-900"] },
  { name: "terra", shades: ["bg-terra-500", "bg-terra-700", "bg-terra-900"] },
  {
    name: "espresso",
    shades: ["bg-espresso-200", "bg-espresso-500", "bg-espresso-900"],
  },
];

export default function UiDemoPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">@tickets/ui</h1>
        <p className="text-muted-foreground">
          Kadife &amp; Altın — monorepo ortak teması
        </p>
      </div>

      <Separator />

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Marka paleti
        </h2>
        <div className="space-y-2">
          {palette.map((row) => (
            <div key={row.name} className="flex items-center gap-3">
              <span className="w-20 text-sm capitalize">{row.name}</span>
              <div className="flex gap-2">
                {row.shades.map((shade) => (
                  <div
                    key={shade}
                    className={`h-10 w-24 rounded-lg border ${shade}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Örnek etkinlik</CardTitle>
          <CardDescription>Bileti kaçırmayın</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Badge>Konser</Badge>
            <Badge variant="secondary">İstanbul</Badge>
            <Badge variant="outline">18+</Badge>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">E-posta</Label>
            <Input id="email" type="email" placeholder="ornek@mail.com" />
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          <Button>Bilet al</Button>
          <Button variant="outline">Detaylar</Button>
          <Button variant="ghost">Paylaş</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
