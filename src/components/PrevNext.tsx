import { FluidProvider } from '@/lib/fluid-provider';
import { Card, CardDescription, CardGroup, CardHeader, CardTitle } from '@/components/ui/card';

interface Neighbor {
  href: string;
  title: string;
}

export default function PrevNext({ prev, next }: { prev: Neighbor; next: Neighbor }) {
  return (
    <FluidProvider>
      <nav aria-label="More saves">
        <CardGroup columns={2} separated border="outlined" className="pn">
          {[{ kind: 'Previous', ...prev }, { kind: 'Next', ...next }].map(({ kind, href, title }) => (
            <Card key={kind} href={href} label={`${kind}: ${title}`}>
              <CardHeader>
                <CardDescription>{kind}</CardDescription>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </CardGroup>
      </nav>
    </FluidProvider>
  );
}
