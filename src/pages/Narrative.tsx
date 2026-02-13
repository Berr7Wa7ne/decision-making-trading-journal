import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Narrative() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Narrative</h1>
        <p className="text-sm text-muted-foreground">Build your daily and weekly market narrative</p>
      </div>

      <Tabs defaultValue="daily">
        <TabsList className="w-full">
          <TabsTrigger value="daily" className="flex-1">Daily</TabsTrigger>
          <TabsTrigger value="weekly" className="flex-1">Weekly</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-4 space-y-4">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">HTF Narrative</CardTitle></CardHeader>
            <CardContent>
              <Textarea placeholder="Where is price drawing to today?" rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Key Levels</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">External Liquidity</Label>
                <Input placeholder="e.g. 1.0950 buy-side" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Internal Liquidity</Label>
                <Input placeholder="e.g. FVG at 1.0880" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Premium / Discount Zones</Label>
                <Input placeholder="e.g. Discount below 1.0850" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Session Expectations</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">London</Label>
                <Textarea placeholder="London session expectation..." rows={2} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">New York</Label>
                <Textarea placeholder="New York session expectation..." rows={2} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">CRT Expectations</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                <Label className="text-xs">Likely Purge Time</Label>
                <Select>
                  <SelectTrigger><SelectValue placeholder="Select purge time" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="london-open">London Open</SelectItem>
                    <SelectItem value="ny-open">NY Open</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-12" onClick={() => toast.success("Daily narrative saved!")}>Save Daily Narrative</Button>
        </TabsContent>

        <TabsContent value="weekly" className="mt-4 space-y-4">
          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">HTF Story</CardTitle></CardHeader>
            <CardContent>
              <Textarea placeholder="Weekly draw on liquidity, higher-time-frame story..." rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Best Trades</CardTitle></CardHeader>
            <CardContent>
              <Textarea placeholder="What worked this week?" rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Worst Trades</CardTitle></CardHeader>
            <CardContent>
              <Textarea placeholder="What mistakes repeated?" rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Psychological Review</CardTitle></CardHeader>
            <CardContent>
              <Textarea placeholder="Emotional patterns observed..." rows={3} />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="pb-3"><CardTitle className="text-base">Action Plan</CardTitle></CardHeader>
            <CardContent>
              <Textarea placeholder="Improvements for next week..." rows={3} />
            </CardContent>
          </Card>

          <Button className="w-full h-12" onClick={() => toast.success("Weekly review saved!")}>Save Weekly Review</Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
