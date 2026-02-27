class UserMailer < ApplicationMailer
  def registration_confirmation(user)
    @user = user
    mail(to: @user.email, subject: 'Добро пожаловать на Cyberun.ru!')
  end

  def password_reset(user)
    @user = user
    mail(to: @user.email, subject: 'Инструкции по сбросу пароля')
  end
end
