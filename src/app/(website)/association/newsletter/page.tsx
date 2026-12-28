import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Typography } from "@/components/atoms/typography/Typography"
import { Button } from "@/components/ui/button"
import { Heading } from "@/components/atoms/typography/Heading"
import { Paragraph } from "@/components/atoms/typography/Paragraph"
import { SectionContainer } from "@/components/atoms/layout/SectionContainer"
import { BlurredBackground } from "@/components/organisms/blurred-background"
import { ImageContent } from "@/components/organisms/image-content"
import { PastNewsletters } from "@/components/molecules/past-newsletters"
import { constructMetadata } from "@/lib/utils/metadata"

// Images
import joinTheTeam from "@/images/about/os24_join-the-team.jpg"

export const metadata = constructMetadata({
  title: "Newsletter Archive | Schrödinger Hat",
  description: "Read past editions of the Schrödinger Hat newsletter. New subscriptions are closed.",
})

export default function NewsletterPage() {
  return (
    <main>
      <SectionContainer size="wide" notAnimated padding="header">
        <BlurredBackground
          points={3}
          colors={["#f75ccb", "#639aff", "#C81824", "#830B16"]}
          blur={100}
          opacity={0.7}
          size={300}
          positioning="center"
        />

        <SectionContainer padding="none">
          <div className="flex flex-col items-center text-center">
            <div className="max-w-4xl">
              <Heading level={1} huge={true}>
                Schrödinger Hat Newsletter Archive
              </Heading>
            </div>
            <div className="max-w-2xl">
              <h2 className="text-[22px] font-normal text-slate-800">
                Explore past editions covering tech trends, open source updates, events, and community news.
              </h2>
              <Paragraph className="mt-6 rounded-lg bg-amber-50 p-4 font-semibold text-amber-900">
                Newsletter subscriptions are closed. Past editions remain available below.
              </Paragraph>
            </div>
          </div>
        </SectionContainer>
      </SectionContainer>

      <SectionContainer size="wide">
        <SectionContainer padding="little" size="wide">
          <div className="flex flex-col items-center gap-12 md:flex-row">
            <div className="md:w-1/2">
              <Heading level={2}>Past community updates</Heading>

              <Paragraph>
                Our newsletter shared tech innovations, open source developments, and community highlights
                curated by the Schrödinger Hat team.
              </Paragraph>

              <Paragraph className="mb-8">Past editions covered:</Paragraph>

              <ul className="mb-8 list-disc space-y-2 pl-5">
                <li>Community news and upcoming events</li>
                <li>Open source project highlights</li>
                <li>Technical articles and tutorials</li>
                <li>Job opportunities and collaborations</li>
                <li>Conference and meetup announcements</li>
              </ul>
            </div>

            <div className="md:w-1/2">
              <PastNewsletters />
            </div>
          </div>
        </SectionContainer>
      </SectionContainer>

      <SectionContainer>
        <div className="rounded-xl bg-slate-100 py-16">
          <SectionContainer padding="none">
            <ImageContent
              title="The editorial team"
              content={
                <>
                  <Typography>
                    Our newsletter was curated by community members who shared relevant and interesting
                    content from the open source world.
                  </Typography>
                  <Typography>
                    The team explored the tech landscape to find projects, resources, and community stories
                    worth sharing.
                  </Typography>
                  <Link href="/association/about-us">
                    <Button className="mt-8">
                      Learn more about our team
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                </>
              }
              imageSrc={joinTheTeam}
              imageAlt="Schrödinger Hat newsletter editorial team"
              imagePosition="right"
            />
          </SectionContainer>
        </div>
      </SectionContainer>
    </main>
  )
}
