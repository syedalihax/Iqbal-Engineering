import Link from "next/link";

const ServicesSection = ({ services }) => {
  if (!services?.length) return null;

  return (
    <section className="gap service-style-one">
        <div className="container">
        <div className="row">
            {services.map((item) => (
            <div key={item.id} className="col-lg-4 col-md-6 col-sm-12 text-center" >
            <div className="service-data">
                <div className="svg-icon d-flex-all">
                    <img className="light-icon" src={item.image} alt={item.title} />
                    <img className="dark-icon" src={item.image} alt={item.title} />
                </div>
                <h3><Link href={`/services/${item.id}`}>{item.title}</Link></h3>
                <p>{item.short}</p>
                <Link href={`/services/${item.id}`} className="icon">
                    <i className="fa-solid fa-angles-right" />
                </Link>
            </div>
            </div>
            ))}
        </div>
        </div>
    </section>
  );
};

export default ServicesSection;