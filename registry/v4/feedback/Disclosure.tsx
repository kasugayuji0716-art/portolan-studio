import { ChevronDown } from 'lucide-react'

export function Disclosure({ question, answer }: { question: string; answer: string }) {
  return (
    <details>
      <summary>
        {question}
        <ChevronDown size={18} />
      </summary>
      <p>{answer}</p>
    </details>
  )
}
