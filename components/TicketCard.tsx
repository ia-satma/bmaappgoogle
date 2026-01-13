import React from 'react';
import { TicketOption } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { ExternalLink } from 'lucide-react';

interface TicketCardProps {
  ticket: TicketOption;
}

const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader>
        <CardTitle>{ticket.name}</CardTitle>
        <CardDescription>{ticket.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow"><div /></CardContent>
      <CardFooter>
        <a href={ticket.externalLink} target="_blank" rel="noopener noreferrer" className="w-full">
          <Button className="w-full">
            <ExternalLink size={16} className="mr-2" />
            Adquirir
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
};

export default TicketCard;