import { FC, HTMLAttributes, Suspense, lazy } from "react"
import { popoverStyle } from "@/components/Guide/GuidePoint/style"

// Load the animation player and its data only when the guide actually shows,
// so they stay off the first-load bundle.
const PointLottie = lazy(async () => {
  const [{ default: Lottie }, { default: animationData }] = await Promise.all([
    import("lottie-react"),
    import("@/components/Guide/assets/lottie/point.json"),
  ])
  const Component: FC = () => (
    <Lottie animationData={animationData} loop={true} autoplay={true} />
  )
  return { default: Component }
})

export const GuidePoint: FC<HTMLAttributes<HTMLDivElement>> = (props) => {
  return (
    <div css={popoverStyle} {...props}>
      <Suspense fallback={null}>
        <PointLottie />
      </Suspense>
    </div>
  )
}

GuidePoint.displayName = "GuidePoint"
