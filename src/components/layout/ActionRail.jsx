import { Link } from 'react-router-dom';
import { Phone, Wrench } from 'lucide-react';
import { company, phoneHref } from '../../constants/companies/CompanyConstants';
import { iconSize } from '../../constants/icons/IconSizeConstants';

/**
 * Call and quote buttons pinned to the bottom below desktop. The page reserves
 * room for it through --rail-height, which is zero where the rail is hidden.
 */
export default function ActionRail() {
  if (!company.phone) return null;

  return (
    <div className="action-rail">
      <div className="container-page grid grid-cols-2 gap-3 py-2">
        <a href={phoneHref} className="btn btn-md btn-steel">
          <Phone size={iconSize.text} aria-hidden="true" />
          Call
        </a>
        <Link to="/contact" className="btn btn-md btn-primary">
          <Wrench size={iconSize.text} aria-hidden="true" />
          Request Service
        </Link>
      </div>
    </div>
  );
}
