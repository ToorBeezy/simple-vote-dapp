import { getMetadata } from "~~/utils/scaffold-eth/getMetadata";

export const metadata = getMetadata({
  title: "Голосование",
  description: "Отдайте один голос «За» или «Против» через MetaMask",
});

const VoteLayout = ({ children }: { children: React.ReactNode }) => {
  return children;
};

export default VoteLayout;
