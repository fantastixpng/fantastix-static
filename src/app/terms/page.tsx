import Image from 'next/image';

export default () => (
  <>
    <h1 style={{ textAlign: 'center' }}>Welcome to</h1>
    <Image src={"/images/logo.png"} alt="" width={50} height={50} />
  </>
);
