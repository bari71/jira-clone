import { redirect } from 'next/navigation';
import { getCurrent } from '../../features/auth/queries';
import { CreateClientForm } from '@/features/clients/components/create-client-form';
import { getClients } from '@/features/clients/queries';


const Home = async () => {

  const user = await getCurrent();
  if (!user) {
    redirect('/sign-in')
  }

  const clients = await getClients();
  if (clients.total === 0) {
    redirect('/clients/create');
  } else {
    redirect(`/clients/${clients.documents[0].$id}`);
  }
}

export default Home;
