import useContentContext from "@/hooks/useContentContext"
import { isListAtEndState, upNextState } from "@/store/upNextState"

/**
 * Returns a function that opens the suggested next source when the open list is
 * finished, and reports whether there was one to open.
 */
const useOpenUpNext = () => {
  const { openSource } = useContentContext()

  return () => {
    const [nextSource] = upNextState.get()
    if (!isListAtEndState.get() || !nextSource) {
      return false
    }

    openSource(nextSource.path)
    return true
  }
}

export default useOpenUpNext
