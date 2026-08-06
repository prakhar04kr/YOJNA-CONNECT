import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  Sparkles,
  Filter,
  BarChart3,
  Bot,
  Shield,
  Smartphone,
  Database,
  ArrowDown,
  CheckCircle2,
  Circle,
  Clock,
  Github,
  Linkedin,
  GraduationCap,
  User,
  MapPin,
  RefreshCw,
  Cloud,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Smart Scheme Discovery",
    description:
      "Browse central and state welfare programs with intelligent categorization and relevance scoring.",
  },
  {
    icon: MapPin,
    title: "State Scheme Catalog",
    description:
      "Explore verified state welfare schemes across 12 major states — at least 10 programmes per state, with filters by state, sector, and eligibility.",
  },
  {
    icon: RefreshCw,
    title: "Weekly AI Database Updates",
    description:
      "Central and state scheme data refreshes automatically every Sunday at 12:00 AM IST so listings stay current without manual redeploys.",
  },
  {
    icon: Sparkles,
    title: "Personalized Recommendations",
    description:
      "Receive scheme suggestions tailored to your age group, sector interests, and eligibility profile.",
  },
  {
    icon: Filter,
    title: "Advanced Search & Filters",
    description:
      "Narrow results by ministry, income limit, sector, and state to find schemes that fit you.",
  },
  {
    icon: BarChart3,
    title: "Live Scheme Statistics",
    description:
      "See totals for central vs state schemes, popularity ranking, and sector coverage at a glance.",
  },
  {
    icon: Bot,
    title: "Guided Help Assistant",
    description:
      "Get quick answers on common welfare programmes, eligibility questions, and how to apply.",
  },
  {
    icon: Cloud,
    title: "Cloud-Ready API",
    description:
      "Lightweight, cached Express API with pagination and indexes — built to scale on Google Cloud VMs.",
  },
  {
    icon: Smartphone,
    title: "Responsive Design",
    description:
      "A mobile-first interface that works seamlessly across phones, tablets, and desktops.",
  },
  {
    icon: Database,
    title: "Always-Fresh Data Access",
    description:
      "Live MySQL-backed API plus weekly sync jobs keep scheme details accurate for citizens.",
  },
];

const techStack = {
  frontend: ["React", "TypeScript", "Vite", "Tailwind CSS", "English + Hindi UI"],
  backend: ["Node.js", "Express.js", "In-memory TTL cache", "Connection pooling"],
  database: ["MySQL 8", "Indexed filters", "sync_runs audit log"],
  automation: [
    "Weekly Sunday 12:00 AM IST scheme sync",
    "Central + state UPSERT pipeline",
    "Optional data.gov.in / JSON feed hooks",
  ],
  analytics: ["Age & sector matching", "Popularity scoring", "Related-scheme suggestions"],
  deployment: [
    "Google Cloud Compute Engine",
    "nginx + PM2 + Let's Encrypt",
    "yojnaconnect.prakharkr.online",
  ],
};

const architectureSteps = [
  { label: "Citizen", description: "Browse schemes on web (desktop or mobile)" },
  { label: "Frontend", description: "React SPA — central, state, and age-based discovery" },
  { label: "REST API", description: "Lightweight Express API with caching & pagination" },
  { label: "MySQL", description: "Central + state schemes, sectors, and sync metadata" },
  { label: "Weekly Sync Job", description: "Sunday 12:00 AM IST AI/catalog refresh for all schemes" },
];

const roadmapPhases = [
  { phase: "Phase 1", status: "Completed", title: "Core Platform", done: true },
  { phase: "Phase 2", status: "Completed", title: "Central Scheme Discovery", done: true },
  { phase: "Phase 3", status: "Completed", title: "State Schemes (12 states)", done: true },
  { phase: "Phase 4", status: "Completed", title: "Weekly AI DB Updates", done: true },
  { phase: "Phase 5", status: "Completed", title: "GCP Cloud Deploy + Domain", done: true },
  { phase: "Phase 6", status: "In Progress", title: "Deeper Gov API Feeds", done: false, active: true },
  { phase: "Phase 7", status: "Planned", title: "Richer Multilingual Content", done: false },
  { phase: "Phase 8", status: "Planned", title: "Mobile Application", done: false },
];

const securityItems = [
  "Environment Variable Protection",
  "Input Validation",
  "Secure API Error Handling",
  "HTTPS (Let's Encrypt)",
  "Least-privilege DB user",
];

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
      <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
      {subtitle && (
        <p className="text-muted-foreground text-lg">{subtitle}</p>
      )}
    </div>
  );
}

export default function About() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-muted/30 border-b py-20 px-4">
        <div className="container mx-auto max-w-3xl text-center space-y-6">
          <Badge variant="secondary" className="text-sm px-4 py-1">
            Civic Technology Platform
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Yojna Connect
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Discover central and state government welfare schemes in one place —
            with personalized filters and an automated weekly database refresh
            that keeps listings up to date.
          </p>
          <p className="text-base text-muted-foreground max-w-xl mx-auto">
            Our mission is to bridge the information gap between citizens and
            government welfare programs — making every eligible benefit
            discoverable, understandable, and accessible.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Badge variant="outline">Central schemes</Badge>
            <Badge variant="outline">12 states · 10+ schemes each</Badge>
            <Badge variant="outline">Sunday 12 AM IST auto-sync</Badge>
          </div>
          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/schemes">
              <Button size="lg" className="text-base px-8 w-full sm:w-auto">
                Explore Schemes
              </Button>
            </Link>
            <Link href="/state-schemes">
              <Button size="lg" variant="outline" className="text-base px-8 w-full sm:w-auto">
                Browse State Schemes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading
            title="Our Mission"
            subtitle="Making welfare information accessible to every citizen"
          />
          <div className="grid md:grid-cols-2 gap-6">
            {[
              "Simplifying access to welfare schemes across central and state governments",
              "Unlocking state-wise catalogues so citizens can find local programmes fast",
              "Keeping data fresh with automated Sunday midnight central + state sync",
              "Reducing information barriers that prevent citizens from claiming benefits",
              "Helping users find eligible schemes based on age, income, sector, and state",
              "Increasing awareness of government benefits through data-driven insights",
            ].map((item) => (
              <div key={item} className="flex gap-3 items-start">
                <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <p className="text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Separator />

      {/* Features */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="container mx-auto max-w-6xl">
          <SectionHeading
            title="Key Features"
            subtitle="Everything you need to discover and understand government schemes"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="border shadow-sm">
                <CardHeader className="pb-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading
            title="Technology Stack"
            subtitle="Built with modern, production-ready tools"
          />
          <div className="grid sm:grid-cols-2 gap-6">
            {Object.entries(techStack).map(([category, items]) => (
              <Card key={category}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground font-medium">
                    {category.replace(/([A-Z])/g, " $1").trim()}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5">
                    {items.map((item) => (
                      <li key={item} className="text-sm font-medium">
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Separator />

      {/* Architecture */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="container mx-auto max-w-lg">
          <SectionHeading
            title="System Architecture"
            subtitle="A straightforward, scalable request flow"
          />
          <div className="flex flex-col items-center gap-2">
            {architectureSteps.map((step, index) => (
              <div key={step.label} className="flex flex-col items-center w-full">
                <Card className="w-full text-center shadow-sm">
                  <CardHeader className="py-4">
                    <CardTitle className="text-lg">{step.label}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                </Card>
                {index < architectureSteps.length - 1 && (
                  <ArrowDown className="h-5 w-5 text-muted-foreground my-1" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI & Analytics */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading
            title="AI Updates & Analytics"
            subtitle="Automated refresh plus smart matching so citizens always see relevant, current schemes"
          />
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              {
                title: "Weekly AI Database Sync",
                body: "Every Sunday at 12:00 AM IST, a dedicated sync job UPSERTs central and state schemes into MySQL — inserting new programmes and updating existing ones without downtime.",
              },
              {
                title: "State + Central Coverage",
                body: "The pipeline refreshes both Government of India schemes and state welfare catalogues (12 states, 10+ schemes each) so local and national benefits stay discoverable together.",
              },
              {
                title: "Recommendation Matching",
                body: "Age group, sector, income, and state filters surface the most relevant welfare programs for each visitor — with related-scheme suggestions on detail pages.",
              },
              {
                title: "Popularity & Stats",
                body: "Live counts of total, central, and state schemes plus popularity scores help highlight high-impact programmes.",
              },
              {
                title: "Extensible Data Feeds",
                body: "Optional hooks for curated JSON feeds and data.gov.in resources let the weekly job pull richer catalogues as official APIs become available.",
              },
              {
                title: "Guided Assistant",
                body: "In-app help answers common questions on eligibility, DigiLocker, MyScheme, and how to apply — reducing the time citizens spend hunting across portals.",
              },
            ].map(({ title, body }) => (
              <Card key={title}>
                <CardHeader>
                  <CardTitle className="text-base">{title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Separator />

      {/* Security */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="container mx-auto max-w-3xl">
          <SectionHeading
            title="Security"
            subtitle="Protecting user data at every layer"
          />
          <div className="flex flex-wrap justify-center gap-3">
            {securityItems.map((item) => (
              <Badge
                key={item}
                variant="outline"
                className="text-sm px-4 py-2"
              >
                <Shield className="h-3.5 w-3.5 mr-1.5" />
                {item}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <SectionHeading
            title="Roadmap"
            subtitle="Our journey from core platform to full-scale civic infrastructure"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {roadmapPhases.map(({ phase, status, title, done, active }) => (
              <Card
                key={phase}
                className={
                  active
                    ? "border-primary shadow-md"
                    : done
                      ? "border-green-200 dark:border-green-900"
                      : ""
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-muted-foreground font-medium">
                      {phase}
                    </CardTitle>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : active ? (
                      <Clock className="h-4 w-4 text-primary" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <Badge
                    variant={done ? "secondary" : active ? "default" : "outline"}
                    className="w-fit text-xs"
                  >
                    {status}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold">{title}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Separator />

      {/* Meet the Developer */}
      <section className="py-16 px-4 bg-muted/20">
        <div className="container mx-auto max-w-3xl">
          <SectionHeading
            title="Meet the Developer"
            subtitle="Built with passion for civic technology and accessible design"
          />
          <Card className="border shadow-sm overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div className="space-y-1">
                  <CardTitle className="text-2xl">Prakhar Kumar</CardTitle>
                  <CardDescription className="text-base font-medium text-foreground/80">
                    Computer Science &amp; Engineering Student
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                Prakhar Kumar is a Computer Science &amp; Engineering student
                passionate about software development, artificial intelligence,
                full-stack web development, and building impactful technology
                solutions. Yojna Connect combines central and state scheme
                discovery with weekly automated database updates and
                personalized filters to create a smarter welfare access
                experience — now live on Google Cloud.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-lg border bg-background p-4 space-y-1">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <GraduationCap className="h-4 w-4" />
                    University
                  </div>
                  <p className="text-sm font-semibold leading-snug">
                    Sathyabama Institute of Science and Technology, Chennai
                  </p>
                </div>
                <div className="rounded-lg border bg-background p-4 space-y-1">
                  <div className="text-sm font-medium text-muted-foreground">
                    Focus
                  </div>
                  <p className="text-sm font-semibold">
                    AI &bull; Full-stack &bull; Performance analytics
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href="https://github.com/prakhar04kr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full gap-2">
                    <Github className="h-4 w-4" />
                    GitHub
                  </Button>
                </a>
                <a
                  href="https://in.linkedin.com/in/prakhar-kumar-7512aa311"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full gap-2">
                    <Linkedin className="h-4 w-4" />
                    LinkedIn
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 bg-primary/5 border-t">
        <div className="container mx-auto max-w-2xl text-center space-y-6">
          <h2 className="text-3xl font-bold tracking-tight">
            Empowering Citizens Through Technology
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Yojna Connect bridges the gap between citizens and government
            welfare schemes — central and state — with weekly AI-powered
            catalogue updates and user-focused design.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link href="/schemes">
              <Button size="lg" className="w-full sm:w-auto px-8">
                Explore Schemes
              </Button>
            </Link>
            <Link href="/state-schemes">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-8"
              >
                State Schemes
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
