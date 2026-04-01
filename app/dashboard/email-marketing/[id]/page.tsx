import DetalheCampanhaEmailClientPage from "./DetalheCampanhaEmailClientPage"

export default function DetalheCampanhaEmailPage({ params }: { params: { id: string } }) {
  return <DetalheCampanhaEmailClientPage id={params.id} />
}
