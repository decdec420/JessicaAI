import { Button } from "@/components/ui/button"

export function CTA() {
  return (
    <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600">
      <div className="max-w-4xl mx-auto text-center text-white">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Ready to Experience the Future of AI?
        </h2>
        <p className="text-xl mb-8 opacity-90">
          Join thousands of users who are already having more meaningful
          conversations with Jessica AI.
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" variant="secondary" asChild>
            <a href="/auth/login">Start Free Trial</a>
          </Button>
          <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-blue-600" asChild>
            <a href="/contact">Contact Sales</a>
          </Button>
        </div>
      </div>
    </section>
  )
}
