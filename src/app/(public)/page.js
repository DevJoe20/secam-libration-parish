import Hero from '@/components/Homepage/Hero'
import LeadershipTeam from '@/components/Homepage/LeadershipTeam'
import Sermon from '@/components/Homepage/Sermon'
import ServiceSchedule from '@/components/Homepage/ServiceSchedule'
import UpcomingEvent from '@/components/Homepage/UpcomingEvent'
import Welcome from '@/components/Homepage/Welcome'
import React from 'react'
import SignUp from './auth/signup/page'
import SignIn from './auth/signin/page'

const page = () => {
  return (
    <div>
        <Hero />
        <SignUp />
        <SignIn />
        <Welcome />
        <ServiceSchedule />
        <UpcomingEvent />
        <LeadershipTeam />
        <Sermon />
    </div>
  )
}

export default page