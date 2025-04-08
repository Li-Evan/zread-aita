import { Card, CardContent } from "@/components/ui/card"

export default function AboutPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold mb-8">About AI Tutor</h1>
      
      <Card className="mb-8">
        <CardContent className="pt-6">
          <h2 className="text-2xl font-semibold mb-4">What is AI Tutor?</h2>
          <p className="text-lg mb-4">
            AI Tutor is an innovative educational platform that leverages artificial intelligence to provide personalized learning experiences. Our AI tutor adapts to your learning style, helps you understand complex concepts, and guides you through your educational journey.
          </p>
          <p className="text-lg mb-4">
            Whether you&apos;re struggling with a specific topic or looking to deepen your understanding, AI Tutor is here to help you achieve your learning goals.
          </p>
        </CardContent>
      </Card>

      {/* <Card className="mb-8">
        <CardContent className="pt-6">
          <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
          <ul className="list-disc list-inside text-lg space-y-2">
            <li>Personalized learning experience</li>
            <li>24/7 availability for questions and support</li>
            <li>Interactive problem-solving sessions</li>
            <li>Progress tracking and performance analytics</li>
            <li>Adaptive learning paths based on your needs</li>
          </ul>
        </CardContent>
      </Card> */}

      <Card>
        <CardContent className="pt-6">
          <h2 className="text-2xl font-semibold mb-4">Watch Our Demo</h2>
          <p className="text-lg mb-4">
            See AI Tutor in action! Watch our demo video to understand how our AI Tutor can help you learn better.
          </p>
          <div className="aspect-video">
            <iframe
              src="https://drive.google.com/file/d/1fGkj_0L79SoMdgqaG7RPs67sqZQy9LU0/preview"
              allow="autoplay"
              className="w-full h-full"
            ></iframe>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 