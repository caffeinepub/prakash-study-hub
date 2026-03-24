import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, Download, Loader2, Lock, Star } from "lucide-react";
import { useState } from "react";
import type { StudyMaterial } from "../backend";
import AdPlaceholder from "../components/AdPlaceholder";
import { useActor } from "../hooks/useActor";

const PLANS = [
  {
    name: "Basic",
    price: "Rs. 499",
    period: "/month",
    popular: false,
    features: [
      "All Free Materials",
      "50+ Premium Notes",
      "Quiz Access",
      "Email Support",
    ],
  },
  {
    name: "Pro",
    price: "Rs. 999",
    period: "/month",
    popular: true,
    features: [
      "Everything in Basic",
      "200+ Premium Notes",
      "PDF Downloads",
      "Live Q&A Sessions",
      "Priority Support",
    ],
  },
  {
    name: "Elite",
    price: "Rs. 2,999",
    period: "/year",
    popular: false,
    features: [
      "Everything in Pro",
      "Personal Mentoring",
      "1-on-1 Sessions",
      "Exam Strategy Pack",
      "Lifetime Updates",
    ],
  },
];

export default function ResourcesPage() {
  const { actor } = useActor();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const { data: materials = [], isLoading } = useQuery<StudyMaterial[]>({
    queryKey: ["study-materials"],
    queryFn: () => actor!.getStudyMaterials(null),
    enabled: !!actor,
  });

  const freeMaterials = materials.filter((m) => m.isFree);
  const premiumMaterials = materials.filter((m) => !m.isFree);

  return (
    <div className="container mx-auto px-4 py-10 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Resources</h1>
        <p className="text-muted-foreground mt-2">
          Access free and premium study materials for exam success
        </p>
      </div>

      <AdPlaceholder variant="banner" className="mb-8" />

      <Tabs defaultValue="free">
        <TabsList className="mb-6">
          <TabsTrigger value="free">
            Free Resources ({freeMaterials.length})
          </TabsTrigger>
          <TabsTrigger value="premium">
            Premium Resources ({premiumMaterials.length})
          </TabsTrigger>
          <TabsTrigger value="pricing">Pricing Plans</TabsTrigger>
        </TabsList>

        <TabsContent value="free">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : freeMaterials.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              No free materials yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {freeMaterials.map((mat) => (
                <div
                  key={mat.title}
                  className="bg-card border border-border rounded-xl p-5 shadow-card"
                >
                  <span className="text-xs font-semibold text-accent">
                    {mat.category}
                  </span>
                  <h3 className="font-semibold text-foreground mt-1 mb-2">
                    {mat.title}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {mat.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full font-medium">
                      Free
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="premium">
          <div className="mb-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center gap-3">
            <Star className="w-5 h-5 text-amber-500 shrink-0" />
            <p className="text-sm text-amber-800 dark:text-amber-300">
              Upgrade to access premium content — expert notes, PDF packs, and
              exam strategy guides.
            </p>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 text-white ml-auto shrink-0"
              onClick={() => setUpgradeOpen(true)}
            >
              Upgrade Now
            </Button>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {premiumMaterials.map((mat) => (
                <div
                  key={mat.title}
                  className="relative bg-card border border-border rounded-xl overflow-hidden shadow-card"
                >
                  <div className="absolute inset-0 bg-card/80 backdrop-blur-sm z-10 flex items-center justify-center flex-col gap-2">
                    <Lock className="w-8 h-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground font-medium">
                      Premium Content
                    </span>
                    <Button
                      size="sm"
                      className="bg-accent hover:bg-accent/90 text-white"
                      onClick={() => setUpgradeOpen(true)}
                    >
                      Unlock
                    </Button>
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-semibold text-accent">
                      {mat.category}
                    </span>
                    <h3 className="font-semibold text-foreground mt-1 mb-2">
                      {mat.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      {mat.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pricing">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`bg-card border rounded-2xl p-6 shadow-card relative ${
                  plan.popular
                    ? "border-accent ring-2 ring-accent/20"
                    : "border-border"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-white text-xs font-bold px-4 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-xl font-bold text-foreground">
                  {plan.name}
                </h3>
                <div className="mt-2 mb-4">
                  <span className="text-3xl font-bold text-primary">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    {plan.period}
                  </span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2 text-sm text-foreground"
                    >
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full ${plan.popular ? "bg-accent hover:bg-accent/90 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
                  onClick={() => setUpgradeOpen(true)}
                >
                  Get {plan.name}
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upgrade Your Plan</DialogTitle>
            <DialogDescription>
              Payment integration coming soon. To enroll now, contact Prakash
              directly.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">
              To upgrade your plan and get instant access to all premium
              materials:
            </p>
            <div className="bg-secondary rounded-lg p-4 text-sm">
              <p className="font-medium">Contact Prakash Pandey</p>
              <p className="text-muted-foreground mt-1">📞 +977-9800000000</p>
              <p className="text-muted-foreground">📧 prakash@studyhub.np</p>
              <p className="text-muted-foreground">
                💬 Facebook: @PrakashStudyHub
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
