import { Card } from "@/components/ui/card"

const features = [
  {
    title: "Cognitive Memory",
    description: "Advanced memory systems that learn and adapt to your preferences and patterns over time."
  },
  {
    title: "Multi-Provider LLM",
    description: "Seamlessly switch between different AI providers for optimal performance and cost efficiency."
  },
  {
    title: "Agent Safety",
    description: "Built-in safety mechanisms and content filtering to ensure secure and appropriate interactions."
  },
  {
    title: "Real-time Chat",
    description: "Instant responses with context awareness and conversation continuity across sessions."
  },
  {
    title: "Privacy First",
    description: "Row-level security and data encryption to keep your conversations private and secure."
  },
  {
    title: "Extensible",
    description: "Modular architecture supporting custom integrations and workflow automations."
  }
]

export function Features() {
  return (
    <section id="features" className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Jessica AI combines advanced AI capabilities with enterprise-grade security
            and reliability.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="p-6">
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
