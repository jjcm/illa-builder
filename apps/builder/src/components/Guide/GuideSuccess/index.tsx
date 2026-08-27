import { FC, Suspense, lazy, useState } from "react"
import { createPortal } from "react-dom"
import { popoverStyle } from "@/components/Guide/GuideSuccess/style"

interface SuccessLottieProps {
  onComplete: () => void
}

// Load the animation player and its data only when the success screen shows,
// so they stay off the first-load bundle.
const SuccessLottie = lazy(async () => {
  const [{ default: Lottie }, { default: animationData }] = await Promise.all([
    import("lottie-react"),
    import("@/components/Guide/assets/lottie/success.json"),
  ])
  const Component: FC<SuccessLottieProps> = ({ onComplete }) => (
    <Lottie
      animationData={animationData}
      loop={false}
      autoplay={true}
      onComplete={onComplete}
    />
  )
  return { default: Component }
})

export const GuideSuccess: FC = () => {
  const [showAnimation, setShowAnimation] = useState(true)

  const handleAnimationComplete = () => {
    setShowAnimation(false)
  }

  return showAnimation
    ? createPortal(
        <div css={popoverStyle}>
          <Suspense fallback={null}>
            <SuccessLottie onComplete={handleAnimationComplete} />
          </Suspense>
        </div>,
        document.body,
      )
    : null
}

GuideSuccess.displayName = "GuideSuccess"
