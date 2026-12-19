import { MotionConfig } from "motion/react"
import PortfolioPage from "./components/PortfolioPage"

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioPage />
    </MotionConfig>
  )
}
