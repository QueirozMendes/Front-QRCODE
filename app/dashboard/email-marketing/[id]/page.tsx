import DetalheCampanhaEmailClientPage from "./DetalheCampanhaEmailClientPage"

export default async function DetalheCampanhaEmailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return <DetalheCampanhaEmailClientPage id={params.id} />
}
