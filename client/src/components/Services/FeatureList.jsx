function FeatureList({ features }) {
  return (
    <div>
      {features?.map((feature, index) => (
        <p key={index}>✓ {feature}</p>
      ))}
    </div>
  );
}

export default FeatureList;